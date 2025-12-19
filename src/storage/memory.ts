import { StorageAdapter } from "./types";
import { UploadedFile } from "../core/types";
import { MultipartError, ERROR_CODES } from "../core/errors";

export function memoryStorage(): StorageAdapter {
  return {
    async handleFile(stream, info): Promise<UploadedFile> {
      const chunks: Buffer[] = [];
      let size = 0;

      return new Promise((resolve, reject) => {
        stream.on("data", chunk => {
          size += chunk.length;
          if (
            info.limits?.fileSize &&
            size > info.limits.fileSize
          ) {
            reject(
              new MultipartError(
                "File too large",
                ERROR_CODES.LIMIT_FILE_SIZE,
                413
              )
            );
          }
          chunks.push(chunk);
        });

        stream.on("end", () => {
          resolve({
            fieldName: info.fieldName,
            originalName: info.filename,
            mimeType: info.mimeType,
            size,
            buffer: Buffer.concat(chunks)
          });
        });

        stream.on("error", reject);
      });
    }
  };
}
