import Busboy from "busboy";
import { MultipartInput, ParsedMultipart } from "./types";
import { StorageAdapter } from "../storage/types";
import { MultipartError, ERROR_CODES } from "./errors";

interface ParseOptions {
  storage: StorageAdapter;
  limits?: {
    fileSize?: number;
  };
  allowedMimeTypes?: string[];
}

export function parseMultipart(
  input: MultipartInput,
  options: ParseOptions
): Promise<ParsedMultipart> {
  return new Promise((resolve, reject) => {
    const busboy = Busboy({
      headers: input.headers,
      limits: options.limits
    });

    const files = [];
    const fields: Record<string, string> = [];
    const fileTasks: Promise<any>[] = [];

    busboy.on("file", (fieldName, stream, info) => {
      const { filename, mimeType } = info;

      if (
        options.allowedMimeTypes &&
        !options.allowedMimeTypes.includes(mimeType)
      ) {
        stream.resume();
        reject(
          new MultipartError(
            "Invalid file type",
            ERROR_CODES.INVALID_MIME_TYPE,
            415
          )
        );
        return;
      }

      fileTasks.push(
        options.storage.handleFile(stream, {
          fieldName,
          filename,
          mimeType,
          limits: options.limits
        })
      );
    });

    busboy.on("field", (name, value) => {
      fields[name] = value;
    });

    busboy.on("error", err => {
      reject(
        new MultipartError(
          err.message,
          ERROR_CODES.MALFORMED_MULTIPART
        )
      );
    });

    busboy.on("finish", async () => {
      try {
        const resolvedFiles = await Promise.all(fileTasks);
        resolve({ files: resolvedFiles, fields });
      } catch (err) {
        reject(err);
      }
    });

    input.stream
      .on("aborted", () => {
        reject(
          new MultipartError(
            "Stream aborted",
            ERROR_CODES.STREAM_ABORTED
          )
        );
      })
      .pipe(busboy);
  });
}
