'use strict';

const Currency = require('../models/currency.model');
const ApiError = require('../utils/ApiError');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { buildBaseFilter } = require('../utils/query-builder');

function buildCurrencyFilter(query) {
  return buildBaseFilter(query);
}

async function createCurrency(payload) {
  const currency = await Currency.create(payload);
  return currency.toJSON();
}

async function listCurrencies(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildCurrencyFilter(query);

  const [totalDocs, docs] = await Promise.all([
    Currency.countDocuments(filter),
    Currency.find(filter).sort({ code: 1 }).skip(skip).limit(limit),
  ]);

  return { currencies: docs.map((d) => d.toJSON()), meta: buildMeta(totalDocs, page, limit) };
}

async function getAllActive() {
  const docs = await Currency.getActive();
  return docs.map((d) => d.toJSON());
}

async function getBaseCurrency() {
  const doc = await Currency.getBaseCurrency();
  if (!doc) {throw ApiError.notFound('No base currency (exchangeRate=1) found');}
  return doc.toJSON();
}

async function getCurrencyById(id) {
  const currency = await Currency.findById(id);
  if (!currency) {throw ApiError.notFound(`Currency with id "${id}" not found`);}
  return currency.toJSON();
}

async function getCurrencyByCode(code) {
  const currency = await Currency.findOne({ code: code.toUpperCase() });
  if (!currency) {throw ApiError.notFound(`Currency with code "${code}" not found`);}
  return currency.toJSON();
}

async function updateCurrency(id, payload) {
  const currency = await Currency.findById(id);
  if (!currency) {throw ApiError.notFound(`Currency with id "${id}" not found`);}
  Object.assign(currency, payload);
  await currency.save();
  return currency.toJSON();
}

async function deleteCurrency(id) {
  const currency = await Currency.findById(id);
  if (!currency) {throw ApiError.notFound(`Currency with id "${id}" not found`);}
  await currency.softDelete();
}

async function hardDeleteCurrency(id) {
  const currency = await Currency.findById(id);
  if (!currency) {throw ApiError.notFound(`Currency with id "${id}" not found`);}
  await currency.deleteOne();
}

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
