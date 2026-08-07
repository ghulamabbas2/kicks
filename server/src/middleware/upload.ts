// Multipart upload handling for admin product images. Files are held in memory (never
// written to disk) so they can be streamed straight to Cloudinary. Only images are
// accepted, capped at 5MB. Multer/validation failures are mapped to a typed 400 so the
// central error handler returns the uniform envelope (see docs/errors-and-validation.md).
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';

import { HttpError } from '../lib/http-error.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

const singleUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.has(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new HttpError(400, 'Only JPEG, PNG, WebP, or AVIF images are allowed'));
  },
}).single('file');

/** Parses a single `file` field, translating multer errors into typed 400s. */
export function uploadSingle(req: Request, res: Response, next: NextFunction): void {
  singleUpload(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      const message =
        err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5MB or smaller' : 'Image upload failed';
      next(new HttpError(400, message));
      return;
    }
    if (err) {
      next(err);
      return;
    }
    next();
  });
}
