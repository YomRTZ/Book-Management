'use strict';

const { buildBookSort, ALLOWED_SORT_FIELDS } = require('../../src/utils/book-query');

describe('buildBookSort', () => {
  it('returns default sort when sortBy is not provided', () => {
    const sort = buildBookSort({});

    expect(sort).toEqual({ popularityScore: -1, createdAt: -1 });
  });

  it('returns text score sort when q is present and no sortBy', () => {
    const sort = buildBookSort({ q: 'gatsby' });

    expect(sort.score).toEqual({ $meta: 'textScore' });
  });

  it('parses single field:dir pair', () => {
    expect(buildBookSort({ sortBy: 'title:asc' })).toEqual({ title: 1 });
    expect(buildBookSort({ sortBy: 'createdAt:desc' })).toEqual({ createdAt: -1 });
  });

  it('parses multiple comma-separated pairs', () => {
    const sort = buildBookSort({ sortBy: 'title:asc,popularityScore:desc' });

    expect(sort).toEqual({ title: 1, popularityScore: -1 });
  });

  it('ignores fields not in ALLOWED_SORT_FIELDS and falls back to default', () => {
    const sort = buildBookSort({ sortBy: 'notAField:asc' });

    expect(sort).toEqual({ popularityScore: -1, createdAt: -1 });
  });

  it('ALLOWED_SORT_FIELDS does not include publishedYear', () => {
    expect(ALLOWED_SORT_FIELDS).not.toContain('publishedYear');
  });

  it('ALLOWED_SORT_FIELDS includes all valid Book schema fields', () => {
    ['title', 'createdAt', 'updatedAt', 'popularityScore', 'averageRating', 'totalReviews', 'viewCount']
      .forEach((f) => expect(ALLOWED_SORT_FIELDS).toContain(f));
  });
});
