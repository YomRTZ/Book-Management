'use strict';

const { buildBookFilter } = require('../../src/utils/book-query');

describe('buildBookFilter', () => {
  it('returns empty filter for empty query', () => {
    expect(buildBookFilter({})).toEqual({});
  });

  it('adds $text search when q is provided', () => {
    const filter = buildBookFilter({ q: 'gatsby' });

    expect(filter.$text).toEqual({ $search: 'gatsby' });
  });

  it('adds author as ObjectId', () => {
    const filter = buildBookFilter({ author: '507f1f77bcf86cd799439011' });

    expect(filter.author.toString()).toBe('507f1f77bcf86cd799439011');
  });

  it('adds genres $in filter for non-empty array', () => {
    const filter = buildBookFilter({ genres: ['507f1f77bcf86cd799439011'] });

    expect(filter.genres).toHaveProperty('$in');
    expect(filter.genres.$in).toHaveLength(1);
  });

  it('skips genres when array is empty', () => {
    const filter = buildBookFilter({ genres: [] });

    expect(filter.genres).toBeUndefined();
  });

  it('adds isActive filter when provided', () => {
    expect(buildBookFilter({ isActive: true }).isActive).toBe(true);
    expect(buildBookFilter({ isActive: false }).isActive).toBe(false);
  });

  it('does not add isActive when undefined', () => {
    expect(buildBookFilter({}).isActive).toBeUndefined();
  });
});
