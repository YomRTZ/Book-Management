'use strict';

const request = require('supertest');
const app = require('../../src/app');
const db = require('../helpers/db');
const { createAuthor, bookPayload } = require('../helpers/fixtures');

beforeAll(async () => { await db.connect(); });
afterEach(async () => { await db.clearDatabase(); });
afterAll(async () => { await db.disconnect(); });

async function createBook(payload) {
  return request(app).post('/api/v1/books').send(payload);
}

describe('GET /api/v1/books/:id', () => {
  it('returns the book for a valid id', async () => {
    const author = await createAuthor();
    const created = await createBook(bookPayload(author.id));
    const id = created.body.data.id;

    const res = await request(app).get(`/api/v1/books/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(id);
  });

  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).get('/api/v1/books/507f1f77bcf86cd799439011');

    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await request(app).get('/api/v1/books/not-an-id');

    expect(res.status).toBe(400);
  });
});

describe('GET /api/v1/books/slug/:slug', () => {
  it('returns the book for a valid slug', async () => {
    const author = await createAuthor();
    const created = await createBook(bookPayload(author.id, [], { title: 'My Slug Book' }));
    const slug = created.body.data.slug;

    const res = await request(app).get(`/api/v1/books/slug/${slug}`);

    expect(res.status).toBe(200);
    expect(res.body.data.slug).toBe(slug);
  });

  it('returns 404 for an unknown slug', async () => {
    const res = await request(app).get('/api/v1/books/slug/no-such-slug');

    expect(res.status).toBe(404);
  });

  it('returns 400 for an invalid slug format (uppercase)', async () => {
    const res = await request(app).get('/api/v1/books/slug/INVALID_SLUG');

    expect(res.status).toBe(400);
  });
});
