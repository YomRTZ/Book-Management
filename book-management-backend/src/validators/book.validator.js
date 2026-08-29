'use strict';

const { z } = require('zod');
const { objectId, pageSchema, limitSchema, isActiveSchema, slugParam } = require('./common');
const { ALLOWED_SORT_FIELDS } = require('../utils/book-query');

const createBookSchema = z.object({
  title:            z.string({ required_error: 'Title is required' }).trim().min(1, 'Title cannot be empty').max(200),
  subtitle:         z.string().trim().max(200).optional().default(''),
  author:           objectId,
  genres:           z.array(objectId).max(20, 'Cannot associate more than 20 genres').optional().default([]),
  description:      z.string().trim().max(5000).optional().default(''),
  shortDescription: z.string().trim().max(500).optional().default(''),
  coverImage:       z.string().trim().max(500).optional().default('default-cover.jpg'),
  isActive:         z.boolean().optional().default(true),
});

const updateBookSchema = z
  .object({
    title:            z.string().trim().min(1).max(200).optional(),
    subtitle:         z.string().trim().max(200).optional(),
    author:           objectId.optional(),
    genres:           z.array(objectId).max(20).optional(),
    description:      z.string().trim().max(5000).optional(),
    shortDescription: z.string().trim().max(500).optional(),
    coverImage:       z.string().trim().max(500).optional(),
    isActive:         z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listBooksSchema = z.object({
  page:     pageSchema,
  limit:    limitSchema,
  q:        z.string().trim().max(200).optional(),
  author:   objectId.optional(),
  genres:   z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : undefined)),
  isActive: isActiveSchema,
  sortBy:   z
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
          return field && ALLOWED_SORT_FIELDS.includes(field);
        })
        .join(',');
      return valid || undefined;
    }),
});

const bookIdParamSchema   = z.object({ id: objectId });
const bookSlugParamSchema = z.object({ slug: slugParam });

module.exports = {
  createBookSchema,
  updateBookSchema,
  listBooksSchema,
  bookIdParamSchema,
  bookSlugParamSchema,
};
