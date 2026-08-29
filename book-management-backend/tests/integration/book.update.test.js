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

describe('PATCH /api/v1/books/:id', () => {
  it('updates allowed fields and returns the updated book', async () => {
    const author = await createAuthor();
    const created = await createBook(bookPayload(author.id));
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/api/v1/books/${id}`)
      .send({ title: 'Updated Title', isActive: false });

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Updated Title');
    expect(res.body.data.isActive).toBe(false);
  });

  it('regenerates slug when title changes', async () => {
    const author = await createAuthor();
    const created = await createBook(bookPayload(author.id, [], { title: 'Original Title' }));
    const id = created.body.data.id;
    const oldSlug = created.body.data.slug;

    const res = await request(app)
      .patch(`/api/v1/books/${id}`)
      .send({ title: 'Brand New Title' });

    expect(res.status).toBe(200);
    expect(res.body.data.slug).not.toBe(oldSlug);
    expect(res.body.data.slug).toContain('brand-new-title');
  });

  it('returns 404 for a non-existent book', async () => {
    const res = await request(app)
      .patch('/api/v1/books/507f1f77bcf86cd799439011')
      .send({ title: 'Whatever' });

    expect(res.status).toBe(404);
  });

  it('returns 400 when body is empty', async () => {
    const author = await createAuthor();
    const created = await createBook(bookPayload(author.id));
    const id = created.body.data.id;

    const res = await request(app).patch(`/api/v1/books/${id}`).send({});

    expect(res.status).toBe(400);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await request(app).patch('/api/v1/books/bad-id').send({ title: 'X' });

    expect(res.status).toBe(400);
  });

  it('returns 404 when updating to a non-existent author', async () => {
    const author = await createAuthor();
    const created = await createBook(bookPayload(author.id));
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/api/v1/books/${id}`)
      .send({ author: '507f1f77bcf86cd799439011' });

    expect(res.status).toBe(404);
  });
});
