'use strict';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Register ALL models so cross-model hooks don't throw "model not found"
require('../../src/models/book.model');
require('../../src/models/author.model');
require('../../src/models/edition.model');
require('../../src/models/publisher.model');
require('../../src/models/bookStatus.model');
require('../../src/models/currency.model');
require('../../src/models/format.model');
require('../../src/models/genre.model');
require('../../src/models/language.model');

let mongod;

async function connect() {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  // Create all model indexes (including text indexes) so queries work correctly
  await mongoose.connection.syncIndexes();
}

async function clearDatabase() {
  const collections = mongoose.connection.collections;
  await Promise.all(Object.values(collections).map((col) => col.deleteMany({})));
}

async function disconnect() {
  await mongoose.disconnect();
  await mongod.stop();
}

module.exports = { connect, clearDatabase, disconnect };
