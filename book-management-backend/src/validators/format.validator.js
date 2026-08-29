'use strict';

const { z } = require('zod');
const { objectId, pageSchema, limitSchema, isActiveSchema, slugParam, buildSortBySchema } = require('./common');

const FORMAT_SORT_FIELDS = ['name', 'createdAt', 'updatedAt'];

const createFormatSchema = z.object({
  name:        z.string().trim().min(1, 'Format name is required').max(50),
  description: z.string().trim().max(200).optional().default(''),
  isDigital:   z.boolean().optional().default(false),
  isPhysical:  z.boolean().optional().default(true),
  isActive:    z.boolean().optional().default(true),
});

const updateFormatSchema = z
  .object({
    name:        z.string().trim().min(1).max(50).optional(),
    description: z.string().trim().max(200).optional(),
    isDigital:   z.boolean().optional(),
    isPhysical:  z.boolean().optional(),
    isActive:    z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listFormatsSchema = z.object({
  page:       pageSchema,
  limit:      limitSchema,
  isActive:   isActiveSchema,
  isDigital:  z.enum(['true', 'false']).optional().transform((v) => (v === undefined ? undefined : v === 'true')),
  isPhysical: z.enum(['true', 'false']).optional().transform((v) => (v === undefined ? undefined : v === 'true')),
  sortBy:     buildSortBySchema(FORMAT_SORT_FIELDS),
});

const formatIdParamSchema   = z.object({ id: objectId });
const formatSlugParamSchema = z.object({ slug: slugParam });

module.exports = {
  createFormatSchema,
  updateFormatSchema,
  listFormatsSchema,
  formatIdParamSchema,
  formatSlugParamSchema,
  FORMAT_SORT_FIELDS,
};
