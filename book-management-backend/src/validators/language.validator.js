'use strict';

const { z } = require('zod');
const { objectId, pageSchema, limitSchema, isActiveSchema, buildSortBySchema } = require('./common');

const LANGUAGE_SORT_FIELDS = ['name', 'code', 'createdAt', 'updatedAt'];

const createLanguageSchema = z.object({
  name:       z.string().trim().min(1, 'Language name is required').max(50),
  code:       z.string().trim().min(2).max(3).toUpperCase(),
  nativeName: z.string().trim().max(50).optional(),
  direction:  z.enum(['ltr', 'rtl']).optional().default('ltr'),
  isActive:   z.boolean().optional().default(true),
});

const updateLanguageSchema = z
  .object({
    name:       z.string().trim().min(1).max(50).optional(),
    code:       z.string().trim().min(2).max(3).toUpperCase().optional(),
    nativeName: z.string().trim().max(50).optional(),
    direction:  z.enum(['ltr', 'rtl']).optional(),
    isActive:   z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listLanguagesSchema = z.object({
  page:      pageSchema,
  limit:     limitSchema,
  isActive:  isActiveSchema,
  q:         z.string().trim().max(100).optional(),
  direction: z.enum(['ltr', 'rtl']).optional(),
  sortBy:    buildSortBySchema(LANGUAGE_SORT_FIELDS),
});

const languageIdParamSchema = z.object({ id: objectId });

module.exports = {
  createLanguageSchema,
  updateLanguageSchema,
  listLanguagesSchema,
  languageIdParamSchema,
  LANGUAGE_SORT_FIELDS,
};
