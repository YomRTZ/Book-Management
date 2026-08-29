'use strict';

const { z } = require('zod');
const { objectId, pageSchema, limitSchema, isActiveSchema, buildSortBySchema } = require('./common');

const CURRENCY_SORT_FIELDS = ['name', 'code', 'exchangeRate', 'createdAt', 'updatedAt'];

const createCurrencySchema = z.object({
  name:         z.string().trim().min(1, 'Currency name is required').max(50),
  code:         z.string().trim().length(3, 'Currency code must be exactly 3 characters').toUpperCase(),
  symbol:       z.string().trim().min(1, 'Symbol is required').max(10),
  exchangeRate: z.number().min(0, 'Exchange rate cannot be negative').optional().default(1),
  isActive:     z.boolean().optional().default(true),
});

const updateCurrencySchema = z
  .object({
    name:         z.string().trim().min(1).max(50).optional(),
    code:         z.string().trim().length(3).toUpperCase().optional(),
    symbol:       z.string().trim().min(1).max(10).optional(),
    exchangeRate: z.number().min(0).optional(),
    isActive:     z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listCurrenciesSchema = z.object({
  page:     pageSchema,
  limit:    limitSchema,
  isActive: isActiveSchema,
  sortBy:   buildSortBySchema(CURRENCY_SORT_FIELDS),
});

const currencyIdParamSchema   = z.object({ id: objectId });
const currencyCodeParamSchema = z.object({
  code: z.string().trim().length(3).toUpperCase(),
});

module.exports = {
  createCurrencySchema,
  updateCurrencySchema,
  listCurrenciesSchema,
  currencyIdParamSchema,
  currencyCodeParamSchema,
  CURRENCY_SORT_FIELDS,
};
