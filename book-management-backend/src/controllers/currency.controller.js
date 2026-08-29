'use strict';

const currencyService = require('../services/currency.service');
const ApiResponse     = require('../utils/ApiResponse');

const createCurrency = async (req, res, next) => {
  try {
    const currency = await currencyService.createCurrency(req.body);
    return ApiResponse.created(res, currency, 'Currency created successfully');
  } catch (err) { return next(err); }
};

const listCurrencies = async (req, res, next) => {
  try {
    const { currencies, meta } = await currencyService.listCurrencies(req.validatedQuery || req.query);
    return ApiResponse.success(res, currencies, 'Currencies retrieved successfully', 200, meta);
  } catch (err) { return next(err); }
};

const getAllActive = async (_req, res, next) => {
  try {
    const currencies = await currencyService.getAllActive();
    return ApiResponse.success(res, currencies, 'Active currencies retrieved successfully');
  } catch (err) { return next(err); }
};

const getBaseCurrency = async (_req, res, next) => {
  try {
    const currency = await currencyService.getBaseCurrency();
    return ApiResponse.success(res, currency, 'Base currency retrieved successfully');
  } catch (err) { return next(err); }
};

const getCurrencyById = async (req, res, next) => {
  try {
    const { id }   = req.validatedParams || req.params;
    const currency = await currencyService.getCurrencyById(id);
    return ApiResponse.success(res, currency, 'Currency retrieved successfully');
  } catch (err) { return next(err); }
};

const getCurrencyByCode = async (req, res, next) => {
  try {
    const { code } = req.validatedParams || req.params;
    const currency = await currencyService.getCurrencyByCode(code);
    return ApiResponse.success(res, currency, 'Currency retrieved successfully');
  } catch (err) { return next(err); }
};

const updateCurrency = async (req, res, next) => {
  try {
    const { id }   = req.validatedParams || req.params;
    const currency = await currencyService.updateCurrency(id, req.body);
    return ApiResponse.success(res, currency, 'Currency updated successfully');
  } catch (err) { return next(err); }
};

const deleteCurrency = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await currencyService.deleteCurrency(id);
    return ApiResponse.success(res, null, 'Currency deactivated successfully');
  } catch (err) { return next(err); }
};

const hardDeleteCurrency = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await currencyService.hardDeleteCurrency(id);
    return ApiResponse.success(res, null, 'Currency permanently deleted');
  } catch (err) { return next(err); }
};

module.exports = {
  createCurrency,
  listCurrencies,
  getAllActive,
  getBaseCurrency,
  getCurrencyById,
  getCurrencyByCode,
  updateCurrency,
  deleteCurrency,
  hardDeleteCurrency,
};
