'use strict';

const db = require('../helpers/db');
const { createAuthor, bookPayload } = require('../helpers/fixtures');
const bookService = require('../../src/services/book.service');

beforeAll(() => db.connect());
afterEach(() => db.clearDatabase());
afterAll(() => db.disconnect());

describe('listBooks', () => {
  it('returns empty list and correct meta when no books exist', async () => {
    const { books, meta } = await bookService.listBooks({ page: 1, limit: 10 });

    expect(books).toEqual([]);
    expect(meta.totalDocs).toBe(0);
    expect(meta.totalPages).toBe(1);
    expect(meta.hasNextPage).toBe(false);
  });

  it('returns all books with pagination meta', async () => {
    const author = await createAuthor();
    await bookService.createBook(bookPayload(author.id, [], { title: 'Book A' }));
    await bookService.createBook(bookPayload(author.id, [], { title: 'Book B' }));

    const { books, meta } = await bookService.listBooks({ page: 1, limit: 10 });

    expect(books).toHaveLength(2);
    expect(meta.totalDocs).toBe(2);
  });

  it('paginates correctly', async () => {
    const author = await createAuthor();
    for (let i = 1; i <= 5; i++) {
      await bookService.createBook(bookPayload(author.id, [], { title: `Book ${i}` }));
    }

    const page1 = await bookService.listBooks({ page: 1, limit: 2 });
    const page3 = await bookService.listBooks({ page: 3, limit: 2 });

    expect(page1.books).toHaveLength(2);
    expect(page1.meta.totalPages).toBe(3);
    expect(page1.meta.hasNextPage).toBe(true);
    expect(page3.books).toHaveLength(1);
    expect(page3.meta.hasNextPage).toBe(false);
  });

  it('filters by author', async () => {
    const a1 = await createAuthor({ firstName: 'Alice', lastName: 'A' });
    const a2 = await createAuthor({ firstName: 'Bob', lastName: 'B' });
    await bookService.createBook(bookPayload(a1.id, [], { title: 'Alice Book' }));
    await bookService.createBook(bookPayload(a2.id, [], { title: 'Bob Book' }));

    const { books } = await bookService.listBooks({ page: 1, limit: 10, author: a1.id });

    expect(books).toHaveLength(1);
    expect(books[0].title).toBe('Alice Book');
  });

  it('filters by isActive=false', async () => {
    const author = await createAuthor();
    await bookService.createBook(bookPayload(author.id, [], { isActive: true, title: 'Active' }));
    await bookService.createBook(bookPayload(author.id, [], { isActive: false, title: 'Inactive' }));

    const { books } = await bookService.listBooks({ page: 1, limit: 10, isActive: false });

    expect(books).toHaveLength(1);
    expect(books[0].title).toBe('Inactive');
  });
});
