'use strict';

const isTest = process.env.NODE_ENV === 'test';

// Required variables (skip in test, MongoMemoryServer provides its own URI)
const REQUIRED = ['MONGODB_URI'];
REQUIRED.forEach((key) => {
  if (!process.env[key] && !isTest) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
});

// Parsed and validated config
const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 5000,
  MONGODB_URI: process.env.MONGODB_URI || '',

  // CORS comma-separated list of allowed origins, in production this must be set
  CORS_ORIGINS: process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : [],

  // Rate limiting
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  RATE_LIMIT_MAX:       parseInt(process.env.RATE_LIMIT_MAX,       10) || 100,

  // Pagination
  DEFAULT_PAGE_SIZE: parseInt(process.env.DEFAULT_PAGE_SIZE, 10) || 10,
  MAX_PAGE_SIZE:     parseInt(process.env.MAX_PAGE_SIZE,     10) || 100,

  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',

  // File uploads
  UPLOAD_DIR:       process.env.UPLOAD_DIR || 'uploads',
  MAX_FILE_SIZE_MB: parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 5,
};

module.exports = env;
