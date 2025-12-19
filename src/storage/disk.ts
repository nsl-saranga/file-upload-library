import fs from "fs";
import path from "path";
import { StorageAdapter } from "./types";
import { UploadedFile } from "../core/types";
import { MultipartError, ERROR_CODES } from "../core/errors";

export function diskStorage(
  destination = "uploads"
): StorageAdapter {
  if (!fs.existsSync(destination)) {
    fs.mkdirSync(destination, { recursive: true });
  }

  return {
    async handleFile(stream, info): Promise<UploadedFile> {
      const filename =
        Date.now() + "-" + Math.random().toString(36).slice(2) +
        path.extname(info.filename);

      const filepath = path.join(destination, filename);
      const out = fs.createWriteStream(filepath);
      let size = 0;

      return new Promise((resolve, reject) => {
        stream.on("data", chunk => {
          size += chunk.length;
          if (
            info.limits?.fileSize &&
            size > info.limits.fileSize
          ) {
            out.destroy();
            fs.unlink(filepath, () => {});
            reject(
              new MultipartError(
                "File too large",
                ERROR_CODES.LIMIT_FILE_SIZE,
                413
              )
            );
          }
        });

        stream.pipe(out);

        out.on("finish", () => {
          resolve({
            fieldName: info.fieldName,
            originalName: info.filename,
            mimeType: info.mimeType,
            size,
            path: filepath
          });
        });

        out.on("error", reject);
      });
    }
  };
}
