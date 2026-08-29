'use strict';

const BookStatus = require('../models/bookStatus.model');
const ApiError   = require('../utils/ApiError');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { buildBaseFilter } = require('../utils/query-builder');

function buildBookStatusFilter(query) {
  return buildBaseFilter(query);
}

async function createBookStatus(payload) {
  const status = await BookStatus.create(payload);
  return status.toJSON();
}

async function listBookStatuses(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildBookStatusFilter(query);

  const [totalDocs, docs] = await Promise.all([
    BookStatus.countDocuments(filter),
    BookStatus.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
  ]);

  return { statuses: docs.map((d) => d.toJSON()), meta: buildMeta(totalDocs, page, limit) };
}

async function getAllActive() {
  const docs = await BookStatus.getActive();
  return docs.map((d) => d.toJSON());
}

async function getBookStatusById(id) {
  const status = await BookStatus.findById(id);
  if (!status) {throw ApiError.notFound(`BookStatus with id "${id}" not found`);}
  return status.toJSON();
}

async function getBookStatusBySlug(slug) {
  const status = await BookStatus.findOne({ slug });
  if (!status) {throw ApiError.notFound(`BookStatus with slug "${slug}" not found`);}
  return status.toJSON();
}

async function updateBookStatus(id, payload) {
  const status = await BookStatus.findById(id);
  if (!status) {throw ApiError.notFound(`BookStatus with id "${id}" not found`);}
  Object.assign(status, payload);
  await status.save();
  return status.toJSON();
}

async function deleteBookStatus(id) {
  const status = await BookStatus.findById(id);
  if (!status) {throw ApiError.notFound(`BookStatus with id "${id}" not found`);}
  await status.softDelete();
}

async function hardDeleteBookStatus(id) {
  const status = await BookStatus.findById(id);
  if (!status) {throw ApiError.notFound(`BookStatus with id "${id}" not found`);}
  await status.deleteOne();
}

module.exports = {
  createBookStatus,
  listBookStatuses,
  getAllActive,
  getBookStatusById,
  getBookStatusBySlug,
  updateBookStatus,
  deleteBookStatus,
  hardDeleteBookStatus,
};
