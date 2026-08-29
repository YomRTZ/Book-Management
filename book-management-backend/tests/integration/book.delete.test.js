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

describe('DELETE /api/v1/books/:id', () => {
  it('soft-deletes a book and returns 200', async () => {
    const author = await createAuthor();
    const created = await createBook(bookPayload(author.id));
    const id = created.body.data.id;

    const delRes = await request(app).delete(`/api/v1/books/${id}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.success).toBe(true);

    // Soft-deleted book must not appear in the default list
    const listRes = await request(app).get('/api/v1/books');
    const ids = listRes.body.data.map((b) => b.id);
    expect(ids).not.toContain(id);
  });

  it('returns 404 for a non-existent book', async () => {
    const res = await request(app).delete('/api/v1/books/507f1f77bcf86cd799439011');

    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await request(app).delete('/api/v1/books/not-valid');

    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/v1/books/:id/permanent', () => {
  it('permanently deletes a book and returns 200', async () => {
    const author = await createAuthor();
    const created = await createBook(bookPayload(author.id));
    const id = created.body.data.id;

    const delRes = await request(app).delete(`/api/v1/books/${id}/permanent`);
    expect(delRes.status).toBe(200);

    // Hard-deleted book must 404 on fetch
    const getRes = await request(app).get(`/api/v1/books/${id}`);
    expect(getRes.status).toBe(404);
  });

  it('returns 404 for a non-existent book', async () => {
    const res = await request(app).delete('/api/v1/books/507f1f77bcf86cd799439011/permanent');

    expect(res.status).toBe(404);
  });
});
