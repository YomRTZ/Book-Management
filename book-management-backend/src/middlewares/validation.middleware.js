'use strict';

const ApiError = require('../utils/ApiError');

const validate = (schema, source = 'body') => {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const issues = result.error.issues ?? result.error.errors ?? [];
      const errors = issues.map((e) => ({ field: e.path.join('.'), message: e.message }));
      return next(ApiError.badRequest('Validation failed', errors));
    }

    if (source === 'body') {
      req.body = result.data;
    } else if (source === 'query') {
      req.validatedQuery = result.data;
    } else if (source === 'params') {
      req.validatedParams = result.data;
    }

    return next();
  };
};

module.exports = validate;
