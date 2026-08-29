'use strict';

const mongoose = require('mongoose');
const Edition   = require('../models/edition.model');
const Book      = require('../models/book.model');
const Publisher = require('../models/publisher.model');
const Language  = require('../models/language.model');
const Format    = require('../models/format.model');
const Currency  = require('../models/currency.model');
const BookStatus = require('../models/bookStatus.model');
const ApiError  = require('../utils/ApiError');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { buildSortFromQuery, buildBaseFilter } = require('../utils/query-builder');
const { EDITION_SORT_FIELDS } = require('../validators/edition.validator');

// Sort configuration
const ALLOWED_SORT_FIELDS = EDITION_SORT_FIELDS;
const DEFAULT_SORT = { publicationDate: -1 };

// Populate configuration
const EDITION_POPULATE = [
  { path: 'book',      select: 'title slug coverImage' },
  { path: 'publisher', select: 'name slug' },
  { path: 'language',  select: 'name code direction' },
  { path: 'format',    select: 'name slug isDigital isPhysical' },
  { path: 'currency',  select: 'code symbol' },
  { path: 'status',    select: 'name slug color' },
];

// List view omits large text fields
const EDITION_LIST_PROJECTION = {
  book: 1, publisher: 1, language: 1, format: 1, currency: 1, status: 1,
  editionNumber: 1, editionType: 1, editionName: 1,
  isbn10: 1, isbn13: 1, asin: 1,
  title: 1, subtitle: 1, shortDescription: 1, coverImage: 1,
  pages: 1, price: 1, originalPrice: 1,
  stock: 1, reservedStock: 1,
  publicationDate: 1, isPublished: 1,
  salesCount: 1, isBestSeller: 1, bestSellerRank: 1,
  averageRating: 1, totalReviews: 1,
  isActive: 1, createdAt: 1, updatedAt: 1,
};

// Reference validators to ensure foreign keys exist
async function assertRefsExist(payload) {
  const checks = [];

  // Book and Publisher use softDeletePlugin — must explicitly exclude soft-deleted docs
  // because .exists() bypasses the pre(/^find/) hook that filters them automatically.
  if (payload.book) {
    checks.push(
      Book.exists({ _id: payload.book, isDeleted: { $ne: true } })
        .then((e) => { if (!e) {throw ApiError.notFound(`Book "${payload.book}" not found`);} })
    );
  }
  if (payload.publisher) {
    checks.push(
      Publisher.exists({ _id: payload.publisher, isDeleted: { $ne: true } })
        .then((e) => { if (!e) {throw ApiError.notFound(`Publisher "${payload.publisher}" not found`);} })
    );
  }

  // Lookup tables (Language, Format, Currency, BookStatus) now also use softDeletePlugin
  if (payload.language) {
    checks.push(
      Language.exists({ _id: payload.language, isDeleted: { $ne: true } })
        .then((e) => { if (!e) {throw ApiError.notFound(`Language "${payload.language}" not found`);} })
    );
  }
  if (payload.format) {
    checks.push(
      Format.exists({ _id: payload.format, isDeleted: { $ne: true } })
        .then((e) => { if (!e) {throw ApiError.notFound(`Format "${payload.format}" not found`);} })
    );
  }
  if (payload.currency) {
    checks.push(
      Currency.exists({ _id: payload.currency, isDeleted: { $ne: true } })
        .then((e) => { if (!e) {throw ApiError.notFound(`Currency "${payload.currency}" not found`);} })
    );
  }
  if (payload.status) {
    checks.push(
      BookStatus.exists({ _id: payload.status, isDeleted: { $ne: true } })
        .then((e) => { if (!e) {throw ApiError.notFound(`BookStatus "${payload.status}" not found`);} })
    );
  }

  await Promise.all(checks);
}

// Filter and sort builders
function buildEditionFilter(query) {
  const filter = buildBaseFilter(query);
  if (query.book)        {filter.book        = new mongoose.Types.ObjectId(query.book);}
  if (query.publisher)   {filter.publisher   = new mongoose.Types.ObjectId(query.publisher);}
  if (query.language)    {filter.language    = new mongoose.Types.ObjectId(query.language);}
  if (query.format)      {filter.format      = new mongoose.Types.ObjectId(query.format);}
  if (query.status)      {filter.status      = new mongoose.Types.ObjectId(query.status);}
  if (query.isPublished !== undefined) {filter.isPublished = query.isPublished;}
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {};
    if (query.minPrice !== undefined) {filter.price.$gte = query.minPrice;}
    if (query.maxPrice !== undefined) {filter.price.$lte = query.maxPrice;}
  }
  return filter;
}

function buildEditionSort(query) {
  return buildSortFromQuery(query.sortBy, ALLOWED_SORT_FIELDS, DEFAULT_SORT);
}

// CRUD operations
async function createEdition(payload) {
  await assertRefsExist(payload);

  // Check for duplicate editionNumber on the same book
  const exists = await Edition.exists({ book: payload.book, editionNumber: payload.editionNumber });
  if (exists) {
    throw ApiError.conflict(
      `Edition number ${payload.editionNumber} already exists for this book`
    );
  }

  const edition = await Edition.create(payload);
  const populated = await Edition.findById(edition._id).populate(EDITION_POPULATE);
  return populated.toJSON();
}

async function listEditions(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildEditionFilter(query);
  const sort   = buildEditionSort(query);

  const [totalDocs, docs] = await Promise.all([
    Edition.countDocuments(filter),
    Edition.find(filter, EDITION_LIST_PROJECTION).populate(EDITION_POPULATE).sort(sort).skip(skip).limit(limit),
  ]);

  return { editions: docs.map((d) => d.toJSON()), meta: buildMeta(totalDocs, page, limit) };
}

async function getEditionById(id) {
  const edition = await Edition.findById(id).populate(EDITION_POPULATE);
  if (!edition) {throw ApiError.notFound(`Edition with id "${id}" not found`);}
  return edition.toJSON();
}

async function getEditionByISBN(isbn) {
  const edition = await Edition.findByISBN(isbn);
  if (!edition) {throw ApiError.notFound(`Edition with ISBN "${isbn}" not found`);}
  return edition.toJSON();
}

async function getAvailableEditions(bookId) {
  const editions = await Edition.findAvailable(bookId);
  return editions.map((e) => e.toJSON());
}

async function getPriceRange(bookId) {
  const result = await Edition.getPriceRange(bookId);
  return result[0] || null;
}

async function updateEdition(id, payload) {
  await assertRefsExist(payload);

  const edition = await Edition.findById(id);
  if (!edition) {throw ApiError.notFound(`Edition with id "${id}" not found`);}

  Object.assign(edition, payload);
  await edition.save();

  const updated = await Edition.findById(edition._id).populate(EDITION_POPULATE);
  return updated.toJSON();
}

async function deleteEdition(id) {
  const edition = await Edition.findById(id);
  if (!edition) {throw ApiError.notFound(`Edition with id "${id}" not found`);}
  await edition.softDelete();
}

async function hardDeleteEdition(id) {
  const edition = await Edition.findById(id);
  if (!edition) {throw ApiError.notFound(`Edition with id "${id}" not found`);}
  await edition.deleteOne();
}

module.exports = {
  createEdition,
  listEditions,
  getEditionById,
  getEditionByISBN,
  getAvailableEditions,
  getPriceRange,
  updateEdition,
  deleteEdition,
  hardDeleteEdition,
};
