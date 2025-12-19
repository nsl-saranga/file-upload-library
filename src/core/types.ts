export interface MultipartInput {
  headers: Record<string, string | string[] | undefined>;
  stream: NodeJS.ReadableStream;
}

export interface UploadedFile {
  fieldName: string;
  originalName: string;
  mimeType: string;
  size: number;
  path?: string;
  buffer?: Buffer;
}

export interface ParsedMultipart {
  files: UploadedFile[];
  fields: Record<string, string>;
}
