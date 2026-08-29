'use strict';

const mongoose = require('mongoose');
const logger   = require('../utils/logger');
const env      = require('./environment');

// In production, autoIndex is disabled for performance so we explicitly create all indexes after connecting
async function ensureIndexes() {
  const modelNames = mongoose.modelNames();
  await Promise.all(
    modelNames.map((name) =>
      mongoose.model(name).createIndexes().catch((err) => {
        logger.error({ err, model: name }, 'Failed to create indexes for model');
      })
    )
  );
  logger.info(`Indexes ensured for models: ${modelNames.join(', ')}`);
}

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      // Disable auto-index in production, indexes are created explicitly below
      autoIndex: env.NODE_ENV !== 'production',
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 2,
      retryWrites: true,
    });

    logger.info(`MongoDB connected: ${conn.connection.host}`);

    // Explicitly create indexes in production after all models are registered (idempotent if indexes exist)
    if (env.NODE_ENV === 'production') {
      await ensureIndexes();
    }

    mongoose.connection.on('error', (err) => {
      logger.error({ err }, 'MongoDB connection error');
    });
    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });
    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected');
    });

    return conn;
  } catch (error) {
    logger.error({ err: error }, 'MongoDB connection failed');
    process.exit(1);
  }
};

module.exports = connectDB;
