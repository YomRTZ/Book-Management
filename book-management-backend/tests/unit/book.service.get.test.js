'use strict';

const db = require('../helpers/db');
const { createAuthor, bookPayload } = require('../helpers/fixtures');
const bookService = require('../../src/services/book.service');

beforeAll(() => db.connect());
afterEach(() => db.clearDatabase());
afterAll(() => db.disconnect());

describe('getBookById', () => {
  it('returns the book for a valid id', async () => {
    const author = await createAuthor();
    const created = await bookService.createBook(bookPayload(author.id));

    const result = await bookService.getBookById(created.id);

    expect(result.id).toBe(created.id);
    expect(result.title).toBe(created.title);
  });

  it('throws 404 for a non-existent id', async () => {
    await expect(bookService.getBookById('507f1f77bcf86cd799439011'))
      .rejects.toMatchObject({ statusCode: 404 });
  });
});

describe('getBookBySlug', () => {
  it('returns the book for a valid slug', async () => {
    const author = await createAuthor();
    const created = await bookService.createBook(bookPayload(author.id, [], { title: 'Slug Test Book' }));

    const result = await bookService.getBookBySlug('slug-test-book');

    expect(result.id).toBe(created.id);
  });

  it('throws 404 for an unknown slug', async () => {
    await expect(bookService.getBookBySlug('no-such-slug'))
      .rejects.toMatchObject({ statusCode: 404 });
  });
});
