'use strict';

const db = require('../helpers/db');
const { createAuthor, bookPayload } = require('../helpers/fixtures');
const bookService = require('../../src/services/book.service');
const Book = require('../../src/models/book.model');

beforeAll(() => db.connect());
afterEach(() => db.clearDatabase());
afterAll(() => db.disconnect());

describe('incrementViewCount', () => {
  it('increments viewCount atomically', async () => {
    const author = await createAuthor();
    const created = await bookService.createBook(bookPayload(author.id));

    await bookService.incrementViewCount(created.id);
    await bookService.incrementViewCount(created.id);

    const doc = await Book.findById(created.id);
    expect(doc.viewCount).toBe(2);
  });

  it('throws 404 for a non-existent id', async () => {
    await expect(bookService.incrementViewCount('507f1f77bcf86cd799439011'))
      .rejects.toMatchObject({ statusCode: 404 });
  });
});
