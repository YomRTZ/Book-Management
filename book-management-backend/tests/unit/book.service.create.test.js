'use strict';

const db = require('../helpers/db');
const { createAuthor, createGenre, bookPayload } = require('../helpers/fixtures');
const bookService = require('../../src/services/book.service');

beforeAll(() => db.connect());
afterEach(() => db.clearDatabase());
afterAll(() => db.disconnect());

describe('createBook', () => {
  it('creates a book and returns a populated JSON object', async () => {
    const author = await createAuthor();
    const payload = bookPayload(author.id);

    const result = await bookService.createBook(payload);

    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('string');
    expect(result.title).toBe(payload.title);
    expect(result.slug).toBeTruthy();
    expect(result.author.id).toBe(author.id);
  });

  it('auto-generates a URL-safe slug from the title', async () => {
    const author = await createAuthor();
    const result = await bookService.createBook(bookPayload(author.id, [], { title: 'Hello World! 2025' }));

    expect(result.slug).toBe('hello-world-2025');
  });

  it('populates genres on the returned object', async () => {
    const author = await createAuthor();
    const genre = await createGenre({ name: 'Fantasy' });

    const result = await bookService.createBook(bookPayload(author.id, [genre.id]));

    expect(result.genres).toHaveLength(1);
    expect(result.genres[0].name).toBe('Fantasy');
  });

  it('throws 404 when author id does not exist', async () => {
    const payload = bookPayload('507f1f77bcf86cd799439011');

    await expect(bookService.createBook(payload)).rejects.toMatchObject({ statusCode: 404 });
  });

  it('throws 400 when a genre id does not exist', async () => {
    const author = await createAuthor();
    const payload = bookPayload(author.id, ['507f1f77bcf86cd799439011']);

    await expect(bookService.createBook(payload)).rejects.toMatchObject({ statusCode: 400 });
  });

  it('increments Author.bookCount after creation', async () => {
    const Author = require('../../src/models/author.model');
    const author = await createAuthor();
    expect(author.bookCount).toBe(0);

    await bookService.createBook(bookPayload(author.id));

    const updated = await Author.findById(author._id);
    expect(updated.bookCount).toBe(1);
  });
});
