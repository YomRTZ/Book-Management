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

describe('GET /api/v1/books', () => {
  it('returns an empty list when no books exist', async () => {
    const res = await request(app).get('/api/v1/books');

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.meta.totalDocs).toBe(0);
  });

  it('returns all active books with pagination meta', async () => {
    const author = await createAuthor();
    await createBook(bookPayload(author.id, [], { title: 'Alpha Book' }));
    await createBook(bookPayload(author.id, [], { title: 'Beta Book' }));

    const res = await request(app).get('/api/v1/books');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.meta).toMatchObject({ totalDocs: 2, currentPage: 1 });
  });

  it('paginates correctly', async () => {
    const author = await createAuthor();
    for (let i = 1; i <= 5; i++) {
      await createBook(bookPayload(author.id, [], { title: `Book ${i}` }));
    }

    const page1 = await request(app).get('/api/v1/books?page=1&limit=2');
    const page2 = await request(app).get('/api/v1/books?page=2&limit=2');
    const page3 = await request(app).get('/api/v1/books?page=3&limit=2');

    expect(page1.status).toBe(200);
    expect(page1.body.data).toHaveLength(2);
    expect(page1.body.meta.totalPages).toBe(3);
    expect(page1.body.meta.hasNextPage).toBe(true);
    expect(page1.body.meta.hasPrevPage).toBe(false);

    expect(page2.body.data).toHaveLength(2);
    expect(page2.body.meta.hasNextPage).toBe(true);
    expect(page2.body.meta.hasPrevPage).toBe(true);

    expect(page3.body.data).toHaveLength(1);
    expect(page3.body.meta.hasNextPage).toBe(false);
  });

  it('filters by author id', async () => {
    const author1 = await createAuthor({ firstName: 'Alice', lastName: 'Smith' });
    const author2 = await createAuthor({ firstName: 'Bob', lastName: 'Jones' });

    await createBook(bookPayload(author1.id, [], { title: 'Alice Book' }));
    await createBook(bookPayload(author2.id, [], { title: 'Bob Book' }));

    const res = await request(app).get(`/api/v1/books?author=${author1.id}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Alice Book');
  });

  it('filters by genre id', async () => {
    const author = await createAuthor();
    const genreA = await createGenre({ name: 'Fantasy' });
    const genreB = await createGenre({ name: 'Horror' });

    await createBook(bookPayload(author.id, [genreA.id], { title: 'Fantasy Book' }));
    await createBook(bookPayload(author.id, [genreB.id], { title: 'Horror Book' }));

    const res = await request(app).get(`/api/v1/books?genres=${genreA.id}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Fantasy Book');
  });

  it('filters by isActive=false', async () => {
    const author = await createAuthor();
    await createBook(bookPayload(author.id, [], { title: 'Active Book', isActive: true }));
    await createBook(bookPayload(author.id, [], { title: 'Inactive Book', isActive: false }));

    const res = await request(app).get('/api/v1/books?isActive=false');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Inactive Book');
  });

  it('sorts by createdAt:asc', async () => {
    const author = await createAuthor();
    await createBook(bookPayload(author.id, [], { title: 'First' }));
    await createBook(bookPayload(author.id, [], { title: 'Second' }));

    const res = await request(app).get('/api/v1/books?sortBy=createdAt:asc');

    expect(res.status).toBe(200);
    expect(res.body.data[0].title).toBe('First');
    expect(res.body.data[1].title).toBe('Second');
  });

  it('uses default limit when limit=abc is provided (coercion)', async () => {
    const res = await request(app).get('/api/v1/books?limit=abc');

    expect(res.status).toBe(200);
  });
});
