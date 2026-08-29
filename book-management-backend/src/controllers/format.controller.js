'use strict';

const formatService = require('../services/format.service');
const ApiResponse   = require('../utils/ApiResponse');

const createFormat = async (req, res, next) => {
  try {
    const format = await formatService.createFormat(req.body);
    return ApiResponse.created(res, format, 'Format created successfully');
  } catch (err) { return next(err); }
};

const listFormats = async (req, res, next) => {
  try {
    const { formats, meta } = await formatService.listFormats(req.validatedQuery || req.query);
    return ApiResponse.success(res, formats, 'Formats retrieved successfully', 200, meta);
  } catch (err) { return next(err); }
};

const getAllActive = async (_req, res, next) => {
  try {
    const formats = await formatService.getAllActive();
    return ApiResponse.success(res, formats, 'Active formats retrieved successfully');
  } catch (err) { return next(err); }
};

const getFormatById = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    const format = await formatService.getFormatById(id);
    return ApiResponse.success(res, format, 'Format retrieved successfully');
  } catch (err) { return next(err); }
};

const getFormatBySlug = async (req, res, next) => {
  try {
    const { slug } = req.validatedParams || req.params;
    const format   = await formatService.getFormatBySlug(slug);
    return ApiResponse.success(res, format, 'Format retrieved successfully');
  } catch (err) { return next(err); }
};

const updateFormat = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    const format = await formatService.updateFormat(id, req.body);
    return ApiResponse.success(res, format, 'Format updated successfully');
  } catch (err) { return next(err); }
};

const deleteFormat = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await formatService.deleteFormat(id);
    return ApiResponse.success(res, null, 'Format deactivated successfully');
  } catch (err) { return next(err); }
};

const hardDeleteFormat = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await formatService.hardDeleteFormat(id);
    return ApiResponse.success(res, null, 'Format permanently deleted');
  } catch (err) { return next(err); }
};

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
