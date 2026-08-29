'use strict';

const pino = require('pino');

const isTest = process.env.NODE_ENV === 'test';
const isDev  = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;

// Pino logger: errors only in test, pretty-printed in dev, JSON in production
const logger = pino({
  level: isTest ? 'error' : (process.env.LOG_LEVEL || 'info'),

  ...(isDev && !isTest
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
            ignore: 'pid,hostname',
          },
        },
      }
    : {}),
});

module.exports = logger;
