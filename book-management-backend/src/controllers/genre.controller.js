'use strict';

const genreService = require('../services/genre.service');
const ApiResponse  = require('../utils/ApiResponse');

const createGenre = async (req, res, next) => {
  try {
    const genre = await genreService.createGenre(req.body);
    return ApiResponse.created(res, genre, 'Genre created successfully');
  } catch (err) {
    return next(err);
  }
};

const listGenres = async (req, res, next) => {
  try {
    const { genres, meta } = await genreService.listGenres(req.validatedQuery || req.query);
    return ApiResponse.success(res, genres, 'Genres retrieved successfully', 200, meta);
  } catch (err) {
    return next(err);
  }
};

const getGenreById = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    const genre  = await genreService.getGenreById(id);
    return ApiResponse.success(res, genre, 'Genre retrieved successfully');
  } catch (err) {
    return next(err);
  }
};

const getGenreBySlug = async (req, res, next) => {
  try {
    const { slug } = req.validatedParams || req.params;
    const genre    = await genreService.getGenreBySlug(slug);
    return ApiResponse.success(res, genre, 'Genre retrieved successfully');
  } catch (err) {
    return next(err);
  }
};

const updateGenre = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    const genre  = await genreService.updateGenre(id, req.body);
    return ApiResponse.success(res, genre, 'Genre updated successfully');
  } catch (err) {
    return next(err);
  }
};

const deleteGenre = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await genreService.deleteGenre(id);
    return ApiResponse.success(res, null, 'Genre deleted successfully');
  } catch (err) {
    return next(err);
  }
};

const hardDeleteGenre = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await genreService.hardDeleteGenre(id);
    return ApiResponse.success(res, null, 'Genre permanently deleted');
  } catch (err) {
    return next(err);
  }
};

const getGenreTree = async (req, res, next) => {
  try {
    const maxDepth = Math.min(parseInt(req.query.maxDepth, 10) || 5, 10);
    const tree     = await genreService.getGenreTree({ maxDepth });
    return ApiResponse.success(res, tree, 'Genre tree retrieved successfully');
  } catch (err) {
    return next(err);
  }
};

const getPopularGenres = async (req, res, next) => {
  try {
    const limit  = parseInt(req.query.limit, 10) || 10;
    const genres = await genreService.getPopularGenres(limit);
    return ApiResponse.success(res, genres, 'Popular genres retrieved successfully');
  } catch (err) {
    return next(err);
  }
};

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
