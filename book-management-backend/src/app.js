'use strict';

const express       = require('express');
const path          = require('path');
const helmet        = require('helmet');
const cors          = require('cors');
const pinoHttp      = require('pino-http');
const compression   = require('compression');
const rateLimit     = require('express-rate-limit');
const swaggerUi     = require('swagger-ui-express');
const swaggerSpec   = require('./config/swagger');

const env               = require('./config/environment');
const logger            = require('./utils/logger');
const requestIdMiddleware  = require('./middlewares/request-id.middleware');
const sanitizeMiddleware   = require('./middlewares/sanitize.middleware');
const notFoundMiddleware   = require('./middlewares/not-found.middleware');
const errorMiddleware      = require('./middlewares/error.middleware');

// Routes (v1)
const bookRouter       = require('./routes/v1/book.route');
const authorRouter     = require('./routes/v1/author.route');
const genreRouter      = require('./routes/v1/genre.route');
const publisherRouter  = require('./routes/v1/publisher.route');
const editionRouter    = require('./routes/v1/edition.route');
const languageRouter   = require('./routes/v1/language.route');
const formatRouter     = require('./routes/v1/format.route');
const currencyRouter   = require('./routes/v1/currency.route');
const bookStatusRouter = require('./routes/v1/bookStatus.route');
const uploadRouter     = require('./routes/v1/upload.route');

const app = express();

// Security headers
app.use(helmet());

// CORS: use allowlist if CORS_ORIGINS is set, otherwise allow all origins (dev only)
const corsOptions =
  env.CORS_ORIGINS.length > 0
    ? {
        origin: (origin, cb) => {
          // Allow requests with no origin (e.g. curl, Postman, server-to-server)
          if (!origin || env.CORS_ORIGINS.includes(origin)) {return cb(null, true);}
          cb(new Error(`CORS: origin "${origin}" not allowed`));
        },
        credentials: true,
      }
    : {};
app.use(cors(corsOptions));

// Request ID middleware (must run before logger so every log line carries the ID)
app.use(requestIdMiddleware);

// HTTP request logging (skip in test)
if (env.NODE_ENV !== 'test') {
  app.use(
    pinoHttp({
      logger,
      // Attach request ID to every HTTP log
      genReqId: (req) => req.id,
      customLogLevel: (_req, res) => {
        if (res.statusCode >= 500) {return 'error';}
        if (res.statusCode >= 400) {return 'warn';}
        return 'info';
      },
    })
  );
}

// Compression and body parsing
app.use(compression());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// HTML sanitization (strips all tags from req.body string fields)
app.use(sanitizeMiddleware);

// Rate limiting (scoped to /api/ so /health is unaffected)
const limiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max:      env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Static file serving for uploaded images
app.use('/uploads', express.static(path.join(__dirname, '..', env.UPLOAD_DIR)));

// Health check
app.get('/health', (_req, res) =>
  res.json({ success: true, message: 'OK', env: env.NODE_ENV })
);

// Swagger UI (non-production only)
if (env.NODE_ENV !== 'production') {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'Book Management API',
    swaggerOptions: { persistAuthorization: true },
  }));
  // Expose raw JSON spec for tooling
  app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));
}

// API v1 routes
app.use('/api/v1/books',         bookRouter);
app.use('/api/v1/authors',       authorRouter);
app.use('/api/v1/genres',        genreRouter);
app.use('/api/v1/publishers',    publisherRouter);
app.use('/api/v1/editions',      editionRouter);
app.use('/api/v1/languages',     languageRouter);
app.use('/api/v1/formats',       formatRouter);
app.use('/api/v1/currencies',    currencyRouter);
app.use('/api/v1/book-statuses', bookStatusRouter);
app.use('/api/v1/uploads',      uploadRouter);

// 404 and global error handlers
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
