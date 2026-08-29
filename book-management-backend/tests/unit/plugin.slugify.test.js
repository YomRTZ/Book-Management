'use strict';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const slugifyPlugin = require('../../src/models/plugins/Slugify.plugin');
const toJSONPlugin = require('../../src/models/plugins/Tojson.plugin');

let mongod;
let Model;

function makeModel() {
  const schema = new mongoose.Schema({ name: String, title: String, slug: String });
  slugifyPlugin(schema, { sourceField: 'name', slugField: 'slug' });
  toJSONPlugin(schema);
  return mongoose.model('SlugTest', schema);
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

describe('slugifyPlugin', () => {
  it('generates a slug from name on create', async () => {
    const doc = await Model.create({ name: 'Science Fiction!' });

    expect(doc.slug).toBe('science-fiction');
  });

  it('handles special characters and leading/trailing hyphens', async () => {
    const doc = await Model.create({ name: '  --Hello World--  ' });

    expect(doc.slug).toBe('hello-world');
  });

  it('does not overwrite a manually provided slug', async () => {
    const doc = await Model.create({ name: 'Something', slug: 'my-custom-slug' });

    expect(doc.slug).toBe('my-custom-slug');
  });

  it('regenerates slug when name is updated on existing doc', async () => {
    const doc = await Model.create({ name: 'Original Name' });
    expect(doc.slug).toBe('original-name');

    doc.name = 'Updated Name';
    await doc.save();

    expect(doc.slug).toBe('updated-name');
  });

  it('does not regenerate slug when an unrelated field changes', async () => {
    const doc = await Model.create({ name: 'Stable Name' });
    const originalSlug = doc.slug;

    doc.title = 'something else';
    await doc.save();

    expect(doc.slug).toBe(originalSlug);
  });
});
