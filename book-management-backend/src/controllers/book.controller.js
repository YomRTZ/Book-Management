'use strict';

const bookService = require('../services/book.service');
const ApiResponse = require('../utils/ApiResponse');

const createBook = async (req, res, next) => {
  try {
    const book = await bookService.createBook(req.body);
    return ApiResponse.created(res, book, 'Book created successfully');
  } catch (err) {
    return next(err);
  }
};

const listBooks = async (req, res, next) => {
  try {
    const { books, meta } = await bookService.listBooks(req.validatedQuery || req.query);
    return ApiResponse.success(res, books, 'Books retrieved successfully', 200, meta);
  } catch (err) {
    return next(err);
  }
};

const getBookById = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    const book = await bookService.getBookById(id);
    bookService.incrementViewCount(id).catch(() => {});
    return ApiResponse.success(res, book, 'Book retrieved successfully');
  } catch (err) {
    return next(err);
  }
};

const getBookBySlug = async (req, res, next) => {
  try {
    const { slug } = req.validatedParams || req.params;
    const book = await bookService.getBookBySlug(slug);
    bookService.incrementViewCount(book.id || book._id?.toString()).catch(() => {});
    return ApiResponse.success(res, book, 'Book retrieved successfully');
  } catch (err) {
    return next(err);
  }
};

const updateBook = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    const book = await bookService.updateBook(id, req.body);
    return ApiResponse.success(res, book, 'Book updated successfully');
  } catch (err) {
    return next(err);
  }
};

const deleteBook = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await bookService.deleteBook(id);
    return ApiResponse.success(res, null, 'Book deleted successfully');
  } catch (err) {
    return next(err);
  }
};

const hardDeleteBook = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await bookService.hardDeleteBook(id);
    return ApiResponse.success(res, null, 'Book permanently deleted');
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createBook,
  listBooks,
  getBookById,
  getBookBySlug,
  updateBook,
  deleteBook,
  hardDeleteBook,
};
