'use strict';

const env = require('../config/environment');

const DEFAULT_PAGE_SIZE = env.DEFAULT_PAGE_SIZE;
const MAX_PAGE_SIZE     = env.MAX_PAGE_SIZE;

// Extracts page/limit/skip from validated query, applies defaults and hard caps
function parsePagination(query) {
  const rawPage  = query.page;
  const rawLimit = query.limit;

  const page  = Number.isFinite(rawPage)  && rawPage  >= 1 ? Math.floor(rawPage)  : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit >= 1
    ? Math.min(Math.floor(rawLimit), MAX_PAGE_SIZE)
    : DEFAULT_PAGE_SIZE;

  return { page, limit, skip: (page - 1) * limit };
}

// Builds pagination metadata for list responses
function buildMeta(totalDocs, page, limit) {
  const totalPages = Math.ceil(totalDocs / limit) || 1;
  return {
    totalDocs,
    totalPages,
    currentPage: page,
    limit,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

module.exports = { parsePagination, buildMeta, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE };
