'use strict';

const Genre    = require('../models/genre.model');
const ApiError = require('../utils/ApiError');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { buildSortFromQuery, buildBaseFilter } = require('../utils/query-builder');
const { GENRE_SORT_FIELDS } = require('../validators/genre.validator');

// Sort configuration
const ALLOWED_SORT_FIELDS = GENRE_SORT_FIELDS;
const DEFAULT_SORT        = { bookCount: -1, name: 1 };
const TEXT_SEARCH_SORT    = { score: { $meta: 'textScore' }, bookCount: -1 };

// Filter and sort builders
function buildGenreFilter(query) {
  const filter = buildBaseFilter(query);
  if (query.q) {filter.$text = { $search: query.q };}
  return filter;
}

function buildGenreSort(query) {
  return buildSortFromQuery(
    query.sortBy,
    ALLOWED_SORT_FIELDS,
    DEFAULT_SORT,
    TEXT_SEARCH_SORT,
    Boolean(query.q),
  );
}

// CRUD operations
async function createGenre(payload) {
  if (payload.parentGenre) {
    const parent = await Genre.exists({ _id: payload.parentGenre });
    if (!parent) {throw ApiError.notFound(`Parent genre "${payload.parentGenre}" not found`);}
  }
  const genre = await Genre.create(payload);
  return genre.toJSON();
}

async function listGenres(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildGenreFilter(query);
  const sort   = buildGenreSort(query);

  const [totalDocs, docs] = await Promise.all([
    Genre.countDocuments(filter),
    Genre.find(filter).sort(sort).skip(skip).limit(limit),
  ]);

  return { genres: docs.map((d) => d.toJSON()), meta: buildMeta(totalDocs, page, limit) };
}

async function getGenreById(id) {
  const genre = await Genre.findById(id);
  if (!genre) {throw ApiError.notFound(`Genre with id "${id}" not found`);}
  return genre.toJSON();
}

async function getGenreBySlug(slug) {
  const genre = await Genre.findOne({ slug });
  if (!genre) {throw ApiError.notFound(`Genre with slug "${slug}" not found`);}
  return genre.toJSON();
}

async function updateGenre(id, payload) {
  const genre = await Genre.findById(id);
  if (!genre) {throw ApiError.notFound(`Genre with id "${id}" not found`);}

  if (payload.parentGenre && payload.parentGenre !== null) {
    const parent = await Genre.exists({ _id: payload.parentGenre });
    if (!parent) {throw ApiError.notFound(`Parent genre "${payload.parentGenre}" not found`);}
    if (String(payload.parentGenre) === String(id)) {
      throw ApiError.badRequest('A genre cannot be its own parent');
    }
  }

  Object.assign(genre, payload);
  await genre.save();
  return genre.toJSON();
}

async function deleteGenre(id) {
  const genre = await Genre.findById(id);
  if (!genre) {throw ApiError.notFound(`Genre with id "${id}" not found`);}
  await genre.softDelete();
}

async function hardDeleteGenre(id) {
  const genre = await Genre.findById(id);
  if (!genre) {throw ApiError.notFound(`Genre with id "${id}" not found`);}
  await genre.deleteOne();
}

function getGenreTree(options = {}) {
  return Genre.getTree(options);
}

async function getPopularGenres(limit = 10) {
  const genres = await Genre.getPopular(limit);
  return genres.map((g) => g.toJSON());
}

module.exports = {
  createGenre,
  listGenres,
  getGenreById,
  getGenreBySlug,
  updateGenre,
  deleteGenre,
  hardDeleteGenre,
  getGenreTree,
  getPopularGenres,
};
