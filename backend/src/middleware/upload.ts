import fs from 'fs';
import path from 'path';
import multer from 'multer';
import type { Request } from 'express';
import type { FileFilterCallback } from 'multer';
import { config } from '../config/config';

const ensureUploadDir = (): string => {
  const absolutePath = path.isAbsolute(config.uploadPath)
    ? config.uploadPath
    : path.resolve(config.uploadPath);

  if (!fs.existsSync(absolutePath)) {
    fs.mkdirSync(absolutePath, { recursive: true });
  }

  return absolutePath;
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = ensureUploadDir();
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const random = Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '_');
    cb(null, `${timestamp}-${random}-${base}${ext}`.toLowerCase());
  },
});

const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback): void => {
  const ext = path.extname(file.originalname).replace('.', '').toLowerCase();
  if (!config.allowedFileTypes.includes(ext)) {
    const error = new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname);
    error.message = 'Unsupported file type';
    return cb(error);
  }
  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.maxAttachmentSize,
  },
});
