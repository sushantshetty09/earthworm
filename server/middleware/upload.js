import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    return cb(new ApiError(400, 'Please upload a JPG, PNG or WEBP image.'));
  },
});

/** Detects the real image type from the file's first bytes (never trust the mimetype alone). */
export function detectImageType(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** Accepts a single "image" field and verifies its magic bytes. */
export const singleImage = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large. Maximum size is 5 MB.' : 'Invalid upload.';
      return next(new ApiError(400, msg));
    }
    if (err) return next(err);
    if (!req.file) return next(new ApiError(400, 'Please choose a photo to scan.'));

    const realType = detectImageType(req.file.buffer);
    if (!realType) return next(new ApiError(400, 'This file is not a valid JPG, PNG or WEBP image.'));
    req.file.mimetype = realType;
    return next();
  });
};
