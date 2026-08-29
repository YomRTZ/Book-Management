'use strict';

const Format   = require('../models/format.model');
const ApiError = require('../utils/ApiError');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { buildBaseFilter } = require('../utils/query-builder');

function buildFormatFilter(query) {
  const filter = buildBaseFilter(query);
  if (query.isDigital  !== undefined) {filter.isDigital  = query.isDigital;}
  if (query.isPhysical !== undefined) {filter.isPhysical = query.isPhysical;}
  return filter;
}

async function createFormat(payload) {
  const format = await Format.create(payload);
  return format.toJSON();
}

async function listFormats(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildFormatFilter(query);

  const [totalDocs, docs] = await Promise.all([
    Format.countDocuments(filter),
    Format.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
  ]);

  return { formats: docs.map((d) => d.toJSON()), meta: buildMeta(totalDocs, page, limit) };
}

async function getAllActive() {
  const docs = await Format.getActive();
  return docs.map((d) => d.toJSON());
}

async function getFormatById(id) {
  const format = await Format.findById(id);
  if (!format) {throw ApiError.notFound(`Format with id "${id}" not found`);}
  return format.toJSON();
}

async function getFormatBySlug(slug) {
  const format = await Format.findOne({ slug });
  if (!format) {throw ApiError.notFound(`Format with slug "${slug}" not found`);}
  return format.toJSON();
}

async function updateFormat(id, payload) {
  const format = await Format.findById(id);
  if (!format) {throw ApiError.notFound(`Format with id "${id}" not found`);}
  Object.assign(format, payload);
  await format.save();
  return format.toJSON();
}

async function deleteFormat(id) {
  const format = await Format.findById(id);
  if (!format) {throw ApiError.notFound(`Format with id "${id}" not found`);}
  await format.softDelete();
}

async function hardDeleteFormat(id) {
  const format = await Format.findById(id);
  if (!format) {throw ApiError.notFound(`Format with id "${id}" not found`);}
  await format.deleteOne();
}

module.exports = {
  createFormat,
  listFormats,
  getAllActive,
  getFormatById,
  getFormatBySlug,
  updateFormat,
  deleteFormat,
  hardDeleteFormat,
};
