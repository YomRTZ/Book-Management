'use strict';

const fs   = require('fs');
const path = require('path');
const env  = require('../config/environment');
const logger = require('../utils/logger');

// Deletes uploaded file from disk, ignores "not found" errors and default placeholders
function deleteUploadedFile(filename) {
  if (!filename) {return;}

  // Don't delete placeholder defaults that live outside uploads dir
  const defaults = new Set([
    'default-cover.jpg',
    'default-author.jpg',
    'default-publisher.png',
  ]);
  if (defaults.has(filename)) {return;}

  const fullPath = path.join(env.UPLOAD_DIR, filename);
  fs.unlink(fullPath, (err) => {
    if (err && err.code !== 'ENOENT') {
      logger.warn({ err, file: fullPath }, 'Failed to delete old upload file');
    }
  });
}

// Returns relative path stored in DB from multer file object (e.g. "books/1720000000000-abc123.jpg")
function getRelativePath(resource, file) {
  return `${resource}/${file.filename}`;
}

// Returns public URL path for stored file (served at /uploads/<resource>/<filename>)
function getPublicUrl(relativePath) {
  if (!relativePath) {return null;}
  return `/uploads/${relativePath}`;
}

module.exports = { deleteUploadedFile, getRelativePath, getPublicUrl };
