'use strict';

const mongoose = require('mongoose');
const { buildSortFromQuery, buildBaseFilter } = require('./query-builder');

// Sort configuration
const ALLOWED_SORT_FIELDS = [
  'title',
  'createdAt',
  'updatedAt',
  'popularityScore',
  'averageRating',
  'totalReviews',
  'viewCount',
];

const DEFAULT_SORT      = { popularityScore: -1, createdAt: -1 };
const TEXT_SEARCH_SORT  = { score: { $meta: 'textScore' }, popularityScore: -1 };

// Field projection for list views (full description omitted, available on single-document endpoints)
const BOOK_LIST_PROJECTION = {
  title: 1, subtitle: 1, slug: 1,
  author: 1, genres: 1, latestEdition: 1,
  shortDescription: 1, coverImage: 1,
  totalEditions: 1, averageRating: 1,
  totalReviews: 1, viewCount: 1, popularityScore: 1,
  isActive: 1, createdAt: 1, updatedAt: 1,
};

// Builds a Mongoose filter object from validated list-books query
function buildBookFilter(query) {
  const filter = buildBaseFilter(query);

  if (query.q) {
    filter.$text = { $search: query.q };
  }

  if (query.author) {
    filter.author = new mongoose.Types.ObjectId(query.author);
  }

  if (query.genres?.length) {
    filter.genres = { $in: query.genres.map((g) => new mongoose.Types.ObjectId(g)) };
  }

  return filter;
}

// Builds a Mongoose sort object from validated query
function buildBookSort(query) {
  return buildSortFromQuery(
    query.sortBy,
    ALLOWED_SORT_FIELDS,
    DEFAULT_SORT,
    TEXT_SEARCH_SORT,
    Boolean(query.q),
  );
}

module.exports = {
  ALLOWED_SORT_FIELDS,
  BOOK_LIST_PROJECTION,
  buildBookFilter,
  buildBookSort,
};
