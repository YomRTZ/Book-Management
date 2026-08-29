'use strict';

const mongoose   = require('mongoose');
const ApiError   = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const logger     = require('../utils/logger');

module.exports = (err, req, res, _next) => {
  logger.error(
    { err, requestId: req.id, method: req.method, url: req.originalUrl },
    'Request error'
  );

  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return ApiResponse.error(res, 'Validation failed', 400, errors);
  }

  if (err instanceof mongoose.Error.CastError) {
    return ApiResponse.error(res, `Invalid value for field "${err.path}"`, 400);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return ApiResponse.error(res, `Duplicate value for "${field}"`, 409);
  }

  if (err instanceof ApiError) {
    return ApiResponse.error(res, err.message, err.statusCode, err.errors);
  }

  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
  return ApiResponse.error(res, message, statusCode);
};
