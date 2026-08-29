'use strict';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const softDeletePlugin = require('../../src/models/plugins/Softdelete.plugin');
const toJSONPlugin = require('../../src/models/plugins/Tojson.plugin');

let mongod;
let Model;

function makeModel() {
  const schema = new mongoose.Schema({ label: String });
  softDeletePlugin(schema);
  toJSONPlugin(schema);
  return mongoose.model('SoftDeleteTest', schema);
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  Model = makeModel();
});

afterEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe('softDeletePlugin', () => {
  it('adds isDeleted=false and deletedAt=null by default', async () => {
    const doc = await Model.create({ label: 'live' });

    expect(doc.isDeleted).toBe(false);
    expect(doc.deletedAt).toBeNull();
  });

  it('softDelete() sets isDeleted=true and records deletedAt', async () => {
    const doc = await Model.create({ label: 'to-delete' });

    await doc.softDelete();

    expect(doc.isDeleted).toBe(true);
    expect(doc.deletedAt).toBeInstanceOf(Date);
  });

  it('soft-deleted docs are excluded from find() by default', async () => {
    const doc = await Model.create({ label: 'deleted-item' });
    await doc.softDelete();

    const found = await Model.find({ label: 'deleted-item' });

    expect(found).toHaveLength(0);
  });

  it('soft-deleted docs are visible with { includeDeleted: true }', async () => {
    const doc = await Model.create({ label: 'hidden' });
    await doc.softDelete();

    const found = await Model.find({ label: 'hidden', includeDeleted: true });

    expect(found).toHaveLength(1);
    expect(found[0].isDeleted).toBe(true);
  });

  it('restore() clears isDeleted and deletedAt', async () => {
    const doc = await Model.create({ label: 'restore-me' });
    await doc.softDelete();
    await doc.restore();

    expect(doc.isDeleted).toBe(false);
    expect(doc.deletedAt).toBeNull();

    const found = await Model.find({ label: 'restore-me' });
    expect(found).toHaveLength(1);
  });
});
