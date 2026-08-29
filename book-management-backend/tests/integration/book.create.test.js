'use strict';

const request = require('supertest');
const app = require('../../src/app');
const db = require('../helpers/db');
const { createAuthor, createGenre, bookPayload } = require('../helpers/fixtures');

beforeAll(async () => { await db.connect(); });
afterEach(async () => { await db.clearDatabase(); });
afterAll(async () => { await db.disconnect(); });

async function createBook(payload) {
  return request(app).post('/api/v1/books').send(payload);
}

describe('POST /api/v1/books', () => {
  it('creates a book with required fields and returns 201', async () => {
    const author = await createAuthor();
    const payload = bookPayload(author.id);

    const res = await createBook(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      title: payload.title,
      subtitle: payload.subtitle,
      isActive: true,
    });
    expect(typeof res.body.data.slug).toBe('string');
    expect(res.body.data.slug.length).toBeGreaterThan(0);
    expect(res.body.data.author).toMatchObject({ id: author.id });
  });

  it('creates a book with genres and populates them', async () => {
    const author = await createAuthor();
    const genre = await createGenre({ name: 'Science Fiction' });
    const payload = bookPayload(author.id, [genre.id]);

    const res = await createBook(payload);

    expect(res.status).toBe(201);
    expect(res.body.data.genres).toHaveLength(1);
    expect(res.body.data.genres[0].name).toBe('Science Fiction');
  });

  it('returns 400 when title is missing', async () => {
    const author = await createAuthor();
    const { title: _title, ...noTitle } = bookPayload(author.id);

    const res = await createBook(noTitle);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.some((e) => e.field === 'title')).toBe(true);
  });

  it('returns 400 when author is missing', async () => {
    const { author: _author, ...noAuthor } = bookPayload('507f1f77bcf86cd799439011');

    const res = await createBook(noAuthor);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 when author ObjectId has invalid format', async () => {
    const res = await createBook(bookPayload('not-an-id'));

    expect(res.status).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'author')).toBe(true);
  });

  it('returns 404 when author ObjectId does not exist', async () => {
    const res = await createBook(bookPayload('507f1f77bcf86cd799439011'));

    expect(res.status).toBe(404);
  });

  it('returns 400 when a genre ObjectId does not exist', async () => {
    const author = await createAuthor();
    const res = await createBook(bookPayload(author.id, ['507f1f77bcf86cd799439011']));

    expect(res.status).toBe(400);
  });

  it('returns 400 when title exceeds 200 characters', async () => {
    const author = await createAuthor();
    const res = await createBook(bookPayload(author.id, [], { title: 'A'.repeat(201) }));

    expect(res.status).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'title')).toBe(true);
  });
});
