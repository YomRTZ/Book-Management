'use strict';

const bookStatusService = require('../services/bookStatus.service');
const ApiResponse       = require('../utils/ApiResponse');

const createBookStatus = async (req, res, next) => {
  try {
    const status = await bookStatusService.createBookStatus(req.body);
    return ApiResponse.created(res, status, 'Book status created successfully');
  } catch (err) { return next(err); }
};

const listBookStatuses = async (req, res, next) => {
  try {
    const { statuses, meta } = await bookStatusService.listBookStatuses(req.validatedQuery || req.query);
    return ApiResponse.success(res, statuses, 'Book statuses retrieved successfully', 200, meta);
  } catch (err) { return next(err); }
};

const getAllActive = async (_req, res, next) => {
  try {
    const statuses = await bookStatusService.getAllActive();
    return ApiResponse.success(res, statuses, 'Active book statuses retrieved successfully');
  } catch (err) { return next(err); }
};

const getBookStatusById = async (req, res, next) => {
  try {
    const { id }  = req.validatedParams || req.params;
    const status  = await bookStatusService.getBookStatusById(id);
    return ApiResponse.success(res, status, 'Book status retrieved successfully');
  } catch (err) { return next(err); }
};

const getBookStatusBySlug = async (req, res, next) => {
  try {
    const { slug } = req.validatedParams || req.params;
    const status   = await bookStatusService.getBookStatusBySlug(slug);
    return ApiResponse.success(res, status, 'Book status retrieved successfully');
  } catch (err) { return next(err); }
};

const updateBookStatus = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    const status = await bookStatusService.updateBookStatus(id, req.body);
    return ApiResponse.success(res, status, 'Book status updated successfully');
  } catch (err) { return next(err); }
};

const deleteBookStatus = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await bookStatusService.deleteBookStatus(id);
    return ApiResponse.success(res, null, 'Book status deactivated successfully');
  } catch (err) { return next(err); }
};

const hardDeleteBookStatus = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await bookStatusService.hardDeleteBookStatus(id);
    return ApiResponse.success(res, null, 'Book status permanently deleted');
  } catch (err) { return next(err); }
};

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
