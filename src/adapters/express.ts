import { Request, Response, NextFunction } from "express";
import { parseMultipart } from "../core/parser";
import { diskStorage } from "../storage/disk";

export function upload(options: {
  storage?: any;
  limits?: { fileSize?: number };
  allowedMimeTypes?: string[];
}) {
  const storage = options.storage || diskStorage();

  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const result = await parseMultipart(
        {
          headers: req.headers,
          stream: req
        },
        {
          storage,
          limits: options.limits,
          allowedMimeTypes: options.allowedMimeTypes
        }
      );

      req.body = result.fields;
      (req as any).files = result.files;

      next();
    } catch (err) {
      next(err);
    }
  };
}
