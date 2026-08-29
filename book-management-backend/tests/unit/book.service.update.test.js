'use strict';

const db = require('../helpers/db');
const { createAuthor, bookPayload } = require('../helpers/fixtures');
const bookService = require('../../src/services/book.service');

beforeAll(() => db.connect());
afterEach(() => db.clearDatabase());
afterAll(() => db.disconnect());

describe('updateBook', () => {
  it('updates allowed fields', async () => {
    const author = await createAuthor();
    const created = await bookService.createBook(bookPayload(author.id));

    const updated = await bookService.updateBook(created.id, { isActive: false, subtitle: 'New Sub' });

    expect(updated.isActive).toBe(false);
    expect(updated.subtitle).toBe('New Sub');
  });

  it('regenerates slug when title changes', async () => {
    const author = await createAuthor();
    const created = await bookService.createBook(bookPayload(author.id, [], { title: 'Original' }));
    expect(created.slug).toBe('original');

    const updated = await bookService.updateBook(created.id, { title: 'Brand New Title' });

    expect(updated.slug).toBe('brand-new-title');
    expect(updated.slug).not.toBe(created.slug);
  });

  it('throws 404 for a non-existent book', async () => {
    await expect(bookService.updateBook('507f1f77bcf86cd799439011', { isActive: false }))
      .rejects.toMatchObject({ statusCode: 404 });
  });

  it('throws 404 when updating to a non-existent author', async () => {
    const author = await createAuthor();
    const created = await bookService.createBook(bookPayload(author.id));

    await expect(
      bookService.updateBook(created.id, { author: '507f1f77bcf86cd799439011' })
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
