'use strict';

const { randomUUID } = require('crypto');

// Assigns a unique request ID to every request, reads X-Request-Id header or generates UUID
module.exports = function requestIdMiddleware(req, res, next) {
  const id = req.headers['x-request-id'] || randomUUID();
  req.id = id;
  res.setHeader('X-Request-Id', id);
  next();
};
