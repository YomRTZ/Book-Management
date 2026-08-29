'use strict';

const editionService = require('../services/edition.service');
const ApiResponse    = require('../utils/ApiResponse');

const createEdition = async (req, res, next) => {
  try {
    const edition = await editionService.createEdition(req.body);
    return ApiResponse.created(res, edition, 'Edition created successfully');
  } catch (err) { return next(err); }
};

const listEditions = async (req, res, next) => {
  try {
    const { editions, meta } = await editionService.listEditions(req.validatedQuery || req.query);
    return ApiResponse.success(res, editions, 'Editions retrieved successfully', 200, meta);
  } catch (err) { return next(err); }
};

const getEditionById = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    const edition = await editionService.getEditionById(id);
    return ApiResponse.success(res, edition, 'Edition retrieved successfully');
  } catch (err) { return next(err); }
};

const getEditionByISBN = async (req, res, next) => {
  try {
    const { isbn } = req.validatedParams || req.params;
    const edition  = await editionService.getEditionByISBN(isbn);
    return ApiResponse.success(res, edition, 'Edition retrieved successfully');
  } catch (err) { return next(err); }
};

const getAvailableEditions = async (req, res, next) => {
  try {
    const { id }     = req.validatedParams || req.params;
    const editions   = await editionService.getAvailableEditions(id);
    return ApiResponse.success(res, editions, 'Available editions retrieved successfully');
  } catch (err) { return next(err); }
};

const getPriceRange = async (req, res, next) => {
  try {
    const { id }  = req.validatedParams || req.params;
    const range   = await editionService.getPriceRange(id);
    return ApiResponse.success(res, range, 'Price range retrieved successfully');
  } catch (err) { return next(err); }
};

const updateEdition = async (req, res, next) => {
  try {
    const { id }  = req.validatedParams || req.params;
    const edition = await editionService.updateEdition(id, req.body);
    return ApiResponse.success(res, edition, 'Edition updated successfully');
  } catch (err) { return next(err); }
};

const deleteEdition = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await editionService.deleteEdition(id);
    return ApiResponse.success(res, null, 'Edition deleted successfully');
  } catch (err) { return next(err); }
};

const hardDeleteEdition = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await editionService.hardDeleteEdition(id);
    return ApiResponse.success(res, null, 'Edition permanently deleted');
  } catch (err) { return next(err); }
};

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
