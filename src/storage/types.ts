import { UploadedFile } from "../core/types";

export interface StorageAdapter {
  handleFile(
    stream: NodeJS.ReadableStream,
    info: {
      fieldName: string;
      filename: string;
      mimeType: string;
      limits?: { fileSize?: number };
    }
  ): Promise<UploadedFile>;
}
