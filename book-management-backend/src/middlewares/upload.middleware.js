'use strict';

const path   = require('path');
const crypto = require('crypto');
const multer = require('multer');
const env    = require('../config/environment');
const ApiError = require('../utils/ApiError');

// Allowed MIME types and extensions for image uploads
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

// Creates a disk storage engine for a specific resource (books, authors, publishers, editions)
function makeDiskStorage(resource) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, path.join(env.UPLOAD_DIR, resource));
    },
    filename: (_req, file, cb) => {
      const ext     = path.extname(file.originalname).toLowerCase();
      const random  = crypto.randomBytes(8).toString('hex');
      const name    = `${Date.now()}-${random}${ext}`;
      cb(null, name);
    },
  });
}

// File filter validates MIME type and extension
function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();

  if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
    return cb(
      ApiError.badRequest(
        `Invalid file type "${file.mimetype}". Allowed types: JPEG, PNG, WebP`
      )
    );
  }
  cb(null, true);
}

// Multer instances per resource
const MAX_SIZE = env.MAX_FILE_SIZE_MB * 1024 * 1024;

const upload = {
  book:      multer({ storage: makeDiskStorage('books'),      fileFilter, limits: { fileSize: MAX_SIZE } }),
  author:    multer({ storage: makeDiskStorage('authors'),    fileFilter, limits: { fileSize: MAX_SIZE } }),
  publisher: multer({ storage: makeDiskStorage('publishers'), fileFilter, limits: { fileSize: MAX_SIZE } }),
  edition:   multer({ storage: makeDiskStorage('editions'),   fileFilter, limits: { fileSize: MAX_SIZE } }),
};

// Wraps multer single-file upload in proper Express error handler
function uploadSingle(uploader, fieldName) {
  return (req, res, next) => {
    uploader.single(fieldName)(req, res, (err) => {
      if (!err) {return next();}
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(ApiError.badRequest(
            `File too large. Maximum size is ${env.MAX_FILE_SIZE_MB}MB`
          ));
        }
        return next(ApiError.badRequest(`Upload error: ${err.message}`));
      }
      // fileFilter errors are already ApiError instances
      return next(err);
    });
  };
}

module.exports = { upload, uploadSingle };
