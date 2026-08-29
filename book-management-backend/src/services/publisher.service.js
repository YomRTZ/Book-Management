'use strict';

const Publisher = require('../models/publisher.model');
const ApiError  = require('../utils/ApiError');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { buildSortFromQuery, buildBaseFilter } = require('../utils/query-builder');
const { PUBLISHER_SORT_FIELDS } = require('../validators/publisher.validator');

// Sort configuration
const ALLOWED_SORT_FIELDS = PUBLISHER_SORT_FIELDS;
const DEFAULT_SORT        = { editionCount: -1, name: 1 };
const TEXT_SEARCH_SORT    = { score: { $meta: 'textScore' }, editionCount: -1 };

// Filter and sort builders
function buildPublisherFilter(query) {
  const filter = buildBaseFilter(query);
  if (query.q)       {filter.$text              = { $search: query.q };}
  if (query.country) {filter['address.country'] = query.country;}
  return filter;
}

function buildPublisherSort(query) {
  return buildSortFromQuery(
    query.sortBy,
    ALLOWED_SORT_FIELDS,
    DEFAULT_SORT,
    TEXT_SEARCH_SORT,
    Boolean(query.q),
  );
}

// CRUD operations
async function createPublisher(payload) {
  const publisher = await Publisher.create(payload);
  return publisher.toJSON();
}

async function listPublishers(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildPublisherFilter(query);
  const sort   = buildPublisherSort(query);

  const [totalDocs, docs] = await Promise.all([
    Publisher.countDocuments(filter),
    Publisher.find(filter).sort(sort).skip(skip).limit(limit),
  ]);

  return { publishers: docs.map((d) => d.toJSON()), meta: buildMeta(totalDocs, page, limit) };
}

async function getPublisherById(id) {
  const publisher = await Publisher.findById(id);
  if (!publisher) {throw ApiError.notFound(`Publisher with id "${id}" not found`);}
  return publisher.toJSON();
}

async function getPublisherBySlug(slug) {
  const publisher = await Publisher.findOne({ slug });
  if (!publisher) {throw ApiError.notFound(`Publisher with slug "${slug}" not found`);}
  return publisher.toJSON();
}

async function updatePublisher(id, payload) {
  const publisher = await Publisher.findById(id);
  if (!publisher) {throw ApiError.notFound(`Publisher with id "${id}" not found`);}
  Object.assign(publisher, payload);
  await publisher.save();
  return publisher.toJSON();
}

async function deletePublisher(id) {
  const publisher = await Publisher.findById(id);
  if (!publisher) {throw ApiError.notFound(`Publisher with id "${id}" not found`);}
  await publisher.softDelete();
}

async function hardDeletePublisher(id) {
  const publisher = await Publisher.findById(id);
  if (!publisher) {throw ApiError.notFound(`Publisher with id "${id}" not found`);}
  await publisher.deleteOne();
}

module.exports = {
  createPublisher,
  listPublishers,
  getPublisherById,
  getPublisherBySlug,
  updatePublisher,
  deletePublisher,
  hardDeletePublisher,
};
