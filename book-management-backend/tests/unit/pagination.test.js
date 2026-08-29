'use strict';

// Unit tests for src/utils/pagination.js
// Pure logic — no database needed.
const { parsePagination, buildMeta, DEFAULT_PAGE_SIZE } = require('../../src/utils/pagination');

describe('parsePagination', () => {
  it('uses defaults when query is empty', () => {
    const result = parsePagination({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(DEFAULT_PAGE_SIZE);
    expect(result.skip).toBe(0);
  });

  it('parses valid page and limit', () => {
    const result = parsePagination({ page: 3, limit: 20 });
    expect(result.page).toBe(3);
    expect(result.limit).toBe(20);
    expect(result.skip).toBe(40);
  });

  it('falls back to defaults for non-finite page', () => {
    expect(parsePagination({ page: NaN }).page).toBe(1);
    expect(parsePagination({ page: -1 }).page).toBe(1);
    expect(parsePagination({ page: 0 }).page).toBe(1);
  });

  it('falls back to default limit for non-finite limit', () => {
    expect(parsePagination({ limit: NaN }).limit).toBe(DEFAULT_PAGE_SIZE);
    expect(parsePagination({ limit: -5 }).limit).toBe(DEFAULT_PAGE_SIZE);
  });

  it('computes skip correctly', () => {
    expect(parsePagination({ page: 1, limit: 10 }).skip).toBe(0);
    expect(parsePagination({ page: 2, limit: 10 }).skip).toBe(10);
    expect(parsePagination({ page: 5, limit: 25 }).skip).toBe(100);
  });
});

describe('buildMeta', () => {
  it('returns correct meta for first page of many', () => {
    const meta = buildMeta(100, 1, 10);
    expect(meta.totalDocs).toBe(100);
    expect(meta.totalPages).toBe(10);
    expect(meta.currentPage).toBe(1);
    expect(meta.limit).toBe(10);
    expect(meta.hasNextPage).toBe(true);
    expect(meta.hasPrevPage).toBe(false);
  });

  it('returns correct meta for the last page', () => {
    const meta = buildMeta(100, 10, 10);
    expect(meta.hasNextPage).toBe(false);
    expect(meta.hasPrevPage).toBe(true);
  });

  it('returns totalPages=1 when there are no docs', () => {
    const meta = buildMeta(0, 1, 10);
    expect(meta.totalDocs).toBe(0);
    expect(meta.totalPages).toBe(1);
    expect(meta.hasNextPage).toBe(false);
    expect(meta.hasPrevPage).toBe(false);
  });

  it('handles partial last page', () => {
    const meta = buildMeta(25, 3, 10);
    expect(meta.totalPages).toBe(3);
    expect(meta.hasNextPage).toBe(false);
    expect(meta.hasPrevPage).toBe(true);
  });
});
