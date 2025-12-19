export class MultipartError extends Error {
  code: string;
  status: number;

  constructor(message: string, code: string, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export const ERROR_CODES = {
  LIMIT_FILE_SIZE: "LIMIT_FILE_SIZE",
  INVALID_MIME_TYPE: "INVALID_MIME_TYPE",
  STREAM_ABORTED: "STREAM_ABORTED",
  MALFORMED_MULTIPART: "MALFORMED_MULTIPART"
} as const;
