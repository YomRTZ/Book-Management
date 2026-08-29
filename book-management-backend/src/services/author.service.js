'use strict';

const Author   = require('../models/author.model');
const ApiError = require('../utils/ApiError');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { buildSortFromQuery, buildBaseFilter } = require('../utils/query-builder');
const { AUTHOR_SORT_FIELDS } = require('../validators/author.validator');

// Sort configuration
const ALLOWED_SORT_FIELDS = AUTHOR_SORT_FIELDS;
const DEFAULT_SORT        = { bookCount: -1, lastName: 1 };
const TEXT_SEARCH_SORT    = { score: { $meta: 'textScore' }, bookCount: -1 };

// Filter and sort builders
function buildAuthorFilter(query) {
  const filter = buildBaseFilter(query);
  if (query.q) {filter.$text = { $search: query.q };}
  return filter;
}

function buildAuthorSort(query) {
  return buildSortFromQuery(
    query.sortBy,
    ALLOWED_SORT_FIELDS,
    DEFAULT_SORT,
    TEXT_SEARCH_SORT,
    Boolean(query.q),
  );
}

// CRUD operations
async function createAuthor(payload) {
  const author = await Author.create(payload);
  return author.toJSON();
}

async function listAuthors(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildAuthorFilter(query);
  const sort   = buildAuthorSort(query);

  const [totalDocs, docs] = await Promise.all([
    Author.countDocuments(filter),
    Author.find(filter).sort(sort).skip(skip).limit(limit),
  ]);

  return { authors: docs.map((d) => d.toJSON()), meta: buildMeta(totalDocs, page, limit) };
}

async function getAuthorById(id) {
  const author = await Author.findById(id);
  if (!author) {throw ApiError.notFound(`Author with id "${id}" not found`);}
  return author.toJSON();
}

async function updateAuthor(id, payload) {
  const author = await Author.findById(id);
  if (!author) {throw ApiError.notFound(`Author with id "${id}" not found`);}
  Object.assign(author, payload);
  await author.save();
  return author.toJSON();
}

async function deleteAuthor(id) {
  const author = await Author.findById(id);
  if (!author) {throw ApiError.notFound(`Author with id "${id}" not found`);}
  await author.softDelete();
}

async function hardDeleteAuthor(id) {
  const author = await Author.findById(id);
  if (!author) {throw ApiError.notFound(`Author with id "${id}" not found`);}
  await author.deleteOne();
}

async function getPopularAuthors(limit = 10) {
  const authors = await Author.findPopular(limit);
  return authors.map((a) => a.toJSON());
}

module.exports = {
  createAuthor,
  listAuthors,
  getAuthorById,
  updateAuthor,
  deleteAuthor,
  hardDeleteAuthor,
  getPopularAuthors,
};
