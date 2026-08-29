'use strict';

const sanitizeHtml = require('sanitize-html');

// Strips all HTML tags and attributes to prevent XSS risks
const SANITIZE_OPTIONS = {
  allowedTags:       [],
  allowedAttributes: {},
  disallowedTagsMode: 'discard',
};

// Recursively sanitizes all string values in an object
function sanitizeValue(value) {
  if (typeof value === 'string') {
    return sanitizeHtml(value, SANITIZE_OPTIONS);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value !== null && typeof value === 'object') {
    return sanitizeObject(value);
  }
  return value;
}

function sanitizeObject(obj) {
  const result = {};
  for (const [key, val] of Object.entries(obj)) {
    result[key] = sanitizeValue(val);
  }
  return result;
}

// Express middleware that sanitizes req.body in-place before validation
module.exports = function sanitizeMiddleware(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  next();
};
