'use strict';

const request = require('supertest');
const app = require('../../src/app');
const db = require('../helpers/db');

beforeAll(async () => { await db.connect(); });
afterEach(async () => { await db.clearDatabase(); });
afterAll(async () => { await db.disconnect(); });

describe('Error handling', () => {
  it('returns 404 for an unknown route', async () => {
    const res = await request(app).get('/api/unknown-route');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 when Content-Type is not JSON on POST', async () => {
    const res = await request(app)
      .post('/api/v1/books')
      .set('Content-Type', 'text/plain')
      .send('plain text body');

    // Express parses it as empty object, Zod catches missing title/author
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
