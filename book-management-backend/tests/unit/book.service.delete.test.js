'use strict';

const db = require('../helpers/db');
const { createAuthor, bookPayload } = require('../helpers/fixtures');
const bookService = require('../../src/services/book.service');

beforeAll(() => db.connect());
afterEach(() => db.clearDatabase());
afterAll(() => db.disconnect());

describe('deleteBook', () => {
  it('soft-deletes a book so it no longer appears in listBooks', async () => {
    const author = await createAuthor();
    const created = await bookService.createBook(bookPayload(author.id));

    await bookService.deleteBook(created.id);

    const { books } = await bookService.listBooks({ page: 1, limit: 10 });
    expect(books.map((b) => b.id)).not.toContain(created.id);
  });

  it('throws 404 for a non-existent book', async () => {
    await expect(bookService.deleteBook('507f1f77bcf86cd799439011'))
      .rejects.toMatchObject({ statusCode: 404 });
  });
});

describe('hardDeleteBook', () => {
  it('permanently removes the book from the database', async () => {
    const author = await createAuthor();
    const created = await bookService.createBook(bookPayload(author.id));

    await bookService.hardDeleteBook(created.id);

    await expect(bookService.getBookById(created.id))
      .rejects.toMatchObject({ statusCode: 404 });
  });

  it('throws 404 for a non-existent book', async () => {
    await expect(bookService.hardDeleteBook('507f1f77bcf86cd799439011'))
      .rejects.toMatchObject({ statusCode: 404 });
  });
});
