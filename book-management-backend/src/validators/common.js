'use strict';

// Shared Zod building blocks used across all resource validators
const { z } = require('zod');
const env = require('../config/environment');

const objectId = z
  .string({ required_error: 'ObjectId is required' })
  .regex(/^[a-f\d]{24}$/i, 'Must be a valid MongoDB ObjectId');

const pageSchema = z.preprocess((raw) => {
  if (raw === undefined || raw === null || raw === '') {return 1;}
  const n = Math.floor(Number(raw));
  return Number.isFinite(n) && n >= 1 ? n : 1;
}, z.number().int().min(1));

const limitSchema = z.preprocess((raw) => {
  if (raw === undefined || raw === null || raw === '') {return env.DEFAULT_PAGE_SIZE;}
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 1) {return env.DEFAULT_PAGE_SIZE;}
  return Math.min(n, env.MAX_PAGE_SIZE);
}, z.number().int().min(1).max(env.MAX_PAGE_SIZE));

const isActiveSchema = z
  .enum(['true', 'false'])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === 'true'));

const slugParam = z
  .string()
  .trim()
  .min(1, 'Slug cannot be empty')
  .max(200, 'Slug too long')
  .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens');

// Returns a Zod schema for sortBy that accepts comma-separated "field:dir" pairs and strips invalid fields
function buildSortBySchema(allowedFields) {
  return z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => {
      if (!v) {return undefined;}
      const valid = v
        .split(',')
        .map((p) => p.trim())
        .filter((p) => {
          const field = p.split(':')[0]?.trim();
          return field && allowedFields.includes(field);
        })
        .join(',');
      return valid || undefined;
    });
}

module.exports = { objectId, pageSchema, limitSchema, isActiveSchema, slugParam, buildSortBySchema };
