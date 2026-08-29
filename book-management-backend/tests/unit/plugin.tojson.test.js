'use strict';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const toJSONPlugin = require('../../src/models/plugins/Tojson.plugin');

let mongod;
let Model;

function makeModel() {
  const schema = new mongoose.Schema({ title: String });
  schema.virtual('upper').get(function () { return this.title?.toUpperCase(); });
  toJSONPlugin(schema);
  return mongoose.model('ToJSONTest', schema);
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

describe('toJSONPlugin', () => {
  it('replaces _id with a string id', async () => {
    const doc = await Model.create({ title: 'hello' });
    const json = doc.toJSON();

    expect(typeof json.id).toBe('string');
    expect(json.id).toBe(doc._id.toString());
    expect(json._id).toBeUndefined();
  });

  it('removes __v version key', async () => {
    const doc = await Model.create({ title: 'hello' });
    const json = doc.toJSON();

    expect(json.__v).toBeUndefined();
  });

  it('includes virtuals', async () => {
    const doc = await Model.create({ title: 'hello' });
    const json = doc.toJSON();

    expect(json.upper).toBe('HELLO');
  });
});
