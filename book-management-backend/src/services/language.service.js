'use strict';

const Language = require('../models/language.model');
const ApiError = require('../utils/ApiError');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { buildSortFromQuery, buildBaseFilter } = require('../utils/query-builder');
const { LANGUAGE_SORT_FIELDS } = require('../validators/language.validator');

// Sort configuration
const ALLOWED_SORT_FIELDS = LANGUAGE_SORT_FIELDS;
const DEFAULT_SORT        = { name: 1 };
const TEXT_SEARCH_SORT    = { score: { $meta: 'textScore' }, name: 1 };

// Filter and sort builders
function buildLanguageFilter(query) {
  const filter = buildBaseFilter(query);
  // Text index covers name, nativeName, code — $text is efficient and consistent
  if (query.q)         {filter.$text = { $search: query.q };}
  if (query.direction) {filter.direction = query.direction;}
  return filter;
}

function buildLanguageSort(query) {
  return buildSortFromQuery(
    query.sortBy,
    ALLOWED_SORT_FIELDS,
    DEFAULT_SORT,
    TEXT_SEARCH_SORT,
    Boolean(query.q),
  );
}

// CRUD operations
async function createLanguage(payload) {
  const language = await Language.create(payload);
  return language.toJSON();
}

async function listLanguages(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildLanguageFilter(query);
  const sort   = buildLanguageSort(query);

  const [totalDocs, docs] = await Promise.all([
    Language.countDocuments(filter),
    Language.find(filter).sort(sort).skip(skip).limit(limit),
  ]);

  return { languages: docs.map((d) => d.toJSON()), meta: buildMeta(totalDocs, page, limit) };
}

async function getAllActive() {
  const docs = await Language.getActive();
  return docs.map((d) => d.toJSON());
}

async function getLanguageById(id) {
  const language = await Language.findById(id);
  if (!language) {throw ApiError.notFound(`Language with id "${id}" not found`);}
  return language.toJSON();
}

async function updateLanguage(id, payload) {
  const language = await Language.findById(id);
  if (!language) {throw ApiError.notFound(`Language with id "${id}" not found`);}
  Object.assign(language, payload);
  await language.save();
  return language.toJSON();
}

async function deleteLanguage(id) {
  const language = await Language.findById(id);
  if (!language) {throw ApiError.notFound(`Language with id "${id}" not found`);}
  await language.softDelete();
}

async function hardDeleteLanguage(id) {
  const language = await Language.findById(id);
  if (!language) {throw ApiError.notFound(`Language with id "${id}" not found`);}
  await language.deleteOne();
}

module.exports = {
  createLanguage,
  listLanguages,
  getAllActive,
  getLanguageById,
  updateLanguage,
  deleteLanguage,
  hardDeleteLanguage,
};
