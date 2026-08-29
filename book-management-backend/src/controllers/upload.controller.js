'use strict';

const Book       = require('../models/book.model');
const Author     = require('../models/author.model');
const Publisher  = require('../models/publisher.model');
const Edition    = require('../models/edition.model');
const ApiError   = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { deleteUploadedFile, getRelativePath, getPublicUrl } = require('../services/upload.service');

// Generic handler: finds document, swaps image field, deletes old file
async function swapImage(Model, id, field, resource, file) {
  const doc = await Model.findById(id);
  if (!doc) {throw ApiError.notFound(`${Model.modelName} with id "${id}" not found`);}

  const oldValue = doc[field];
  const newRelative = getRelativePath(resource, file);

  doc[field] = newRelative;
  await doc.save();

  // Delete old file after DB is updated (fire-and-forget)
  if (oldValue) {deleteUploadedFile(oldValue);}

  return { [field]: newRelative, url: getPublicUrl(newRelative) };
}

const uploadBookCover = async (req, res, next) => {
  try {
    if (!req.file) {throw ApiError.badRequest('No image file provided');}
    const { id } = req.validatedParams || req.params;
    const result = await swapImage(Book, id, 'coverImage', 'books', req.file);
    return ApiResponse.success(res, result, 'Book cover image uploaded successfully');
  } catch (err) {
    // Clean up uploaded file if DB update failed
    if (req.file) {deleteUploadedFile(getRelativePath('books', req.file));}
    return next(err);
  }
};

const uploadAuthorPhoto = async (req, res, next) => {
  try {
    if (!req.file) {throw ApiError.badRequest('No image file provided');}
    const { id } = req.validatedParams || req.params;
    const result = await swapImage(Author, id, 'photo', 'authors', req.file);
    return ApiResponse.success(res, result, 'Author photo uploaded successfully');
  } catch (err) {
    if (req.file) {deleteUploadedFile(getRelativePath('authors', req.file));}
    return next(err);
  }
};

const uploadPublisherLogo = async (req, res, next) => {
  try {
    if (!req.file) {throw ApiError.badRequest('No image file provided');}
    const { id } = req.validatedParams || req.params;
    const result = await swapImage(Publisher, id, 'logo', 'publishers', req.file);
    return ApiResponse.success(res, result, 'Publisher logo uploaded successfully');
  } catch (err) {
    if (req.file) {deleteUploadedFile(getRelativePath('publishers', req.file));}
    return next(err);
  }
};

const uploadEditionCover = async (req, res, next) => {
  try {
    if (!req.file) {throw ApiError.badRequest('No image file provided');}
    const { id } = req.validatedParams || req.params;
    const result = await swapImage(Edition, id, 'coverImage', 'editions', req.file);
    return ApiResponse.success(res, result, 'Edition cover image uploaded successfully');
  } catch (err) {
    if (req.file) {deleteUploadedFile(getRelativePath('editions', req.file));}
    return next(err);
  }
};

module.exports = {
  uploadBookCover,
  uploadAuthorPhoto,
  uploadPublisherLogo,
  uploadEditionCover,
};
