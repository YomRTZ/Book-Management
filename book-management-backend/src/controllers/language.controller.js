'use strict';

const languageService = require('../services/language.service');
const ApiResponse     = require('../utils/ApiResponse');

const createLanguage = async (req, res, next) => {
  try {
    const language = await languageService.createLanguage(req.body);
    return ApiResponse.created(res, language, 'Language created successfully');
  } catch (err) { return next(err); }
};

const listLanguages = async (req, res, next) => {
  try {
    const { languages, meta } = await languageService.listLanguages(req.validatedQuery || req.query);
    return ApiResponse.success(res, languages, 'Languages retrieved successfully', 200, meta);
  } catch (err) { return next(err); }
};

const getAllActive = async (_req, res, next) => {
  try {
    const languages = await languageService.getAllActive();
    return ApiResponse.success(res, languages, 'Active languages retrieved successfully');
  } catch (err) { return next(err); }
};

const getLanguageById = async (req, res, next) => {
  try {
    const { id }   = req.validatedParams || req.params;
    const language = await languageService.getLanguageById(id);
    return ApiResponse.success(res, language, 'Language retrieved successfully');
  } catch (err) { return next(err); }
};

const updateLanguage = async (req, res, next) => {
  try {
    const { id }   = req.validatedParams || req.params;
    const language = await languageService.updateLanguage(id, req.body);
    return ApiResponse.success(res, language, 'Language updated successfully');
  } catch (err) { return next(err); }
};

const deleteLanguage = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await languageService.deleteLanguage(id);
    return ApiResponse.success(res, null, 'Language deactivated successfully');
  } catch (err) { return next(err); }
};

const hardDeleteLanguage = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await languageService.hardDeleteLanguage(id);
    return ApiResponse.success(res, null, 'Language permanently deleted');
  } catch (err) { return next(err); }
};

module.exports = {
  createLanguage,
  listLanguages,
  getAllActive,
  getLanguageById,
  updateLanguage,
  deleteLanguage,
  hardDeleteLanguage,
};
