'use strict';

const authorService = require('../services/author.service');
const ApiResponse   = require('../utils/ApiResponse');

const createAuthor = async (req, res, next) => {
  try {
    const author = await authorService.createAuthor(req.body);
    return ApiResponse.created(res, author, 'Author created successfully');
  } catch (err) {
    return next(err);
  }
};

const listAuthors = async (req, res, next) => {
  try {
    const { authors, meta } = await authorService.listAuthors(req.validatedQuery || req.query);
    return ApiResponse.success(res, authors, 'Authors retrieved successfully', 200, meta);
  } catch (err) {
    return next(err);
  }
};

const getAuthorById = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    const author = await authorService.getAuthorById(id);
    return ApiResponse.success(res, author, 'Author retrieved successfully');
  } catch (err) {
    return next(err);
  }
};

const updateAuthor = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    const author = await authorService.updateAuthor(id, req.body);
    return ApiResponse.success(res, author, 'Author updated successfully');
  } catch (err) {
    return next(err);
  }
};

const deleteAuthor = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await authorService.deleteAuthor(id);
    return ApiResponse.success(res, null, 'Author deleted successfully');
  } catch (err) {
    return next(err);
  }
};

const hardDeleteAuthor = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await authorService.hardDeleteAuthor(id);
    return ApiResponse.success(res, null, 'Author permanently deleted');
  } catch (err) {
    return next(err);
  }
};

const getPopularAuthors = async (req, res, next) => {
  try {
    const limit   = parseInt(req.query.limit, 10) || 10;
    const authors = await authorService.getPopularAuthors(limit);
    return ApiResponse.success(res, authors, 'Popular authors retrieved successfully');
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createAuthor,
  listAuthors,
  getAuthorById,
  updateAuthor,
  deleteAuthor,
  hardDeleteAuthor,
  getPopularAuthors,
};
