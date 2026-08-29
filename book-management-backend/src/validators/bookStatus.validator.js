'use strict';

const { z } = require('zod');
const { objectId, pageSchema, limitSchema, isActiveSchema, slugParam, buildSortBySchema } = require('./common');

const BOOK_STATUS_SORT_FIELDS = ['name', 'createdAt', 'updatedAt'];

const createBookStatusSchema = z.object({
  name:        z.string().trim().min(1, 'Status name is required').max(50),
  description: z.string().trim().max(200).optional().default(''),
  color:       z
    .string()
    .trim()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Must be a valid hex color code e.g. #FF5733')
    .optional()
    .default('#808080'),
  isActive: z.boolean().optional().default(true),
});

const updateBookStatusSchema = z
  .object({
    name:        z.string().trim().min(1).max(50).optional(),
    description: z.string().trim().max(200).optional(),
    color:       z
      .string()
      .trim()
      .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Must be a valid hex color code')
      .optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listBookStatusesSchema = z.object({
  page:     pageSchema,
  limit:    limitSchema,
  isActive: isActiveSchema,
  sortBy:   buildSortBySchema(BOOK_STATUS_SORT_FIELDS),
});

const bookStatusIdParamSchema   = z.object({ id: objectId });
const bookStatusSlugParamSchema = z.object({ slug: slugParam });

module.exports = {
  createBookStatusSchema,
  updateBookStatusSchema,
  listBookStatusesSchema,
  bookStatusIdParamSchema,
  bookStatusSlugParamSchema,
  BOOK_STATUS_SORT_FIELDS,
};
