import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import createHttpError from '../utils/createHttpError.js';

export const UPLOADS_DIR = fileURLToPath(
  new URL('../../uploads', import.meta.url)
);

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_MIME_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename(req, file, cb) {
    const ext = ALLOWED_MIME_TYPES[file.mimetype] || '.jpg';
    const uniqueSuffix = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    cb(null, `complaint-${uniqueSuffix}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isValidMime = Boolean(ALLOWED_MIME_TYPES[file.mimetype]);
  const isValidExt = ALLOWED_EXTENSIONS.has(ext);

  if (!isValidMime || !isValidExt) {
    return cb(
      createHttpError(
        400,
        'Invalid file type. Only JPG, JPEG, PNG, and WEBP images are allowed.'
      )
    );
  }

  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

export const uploadComplaintImage = upload.single('image');
