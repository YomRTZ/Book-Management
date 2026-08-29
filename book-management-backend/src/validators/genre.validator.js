'use strict';

const { z } = require('zod');
const { objectId, pageSchema, limitSchema, isActiveSchema, slugParam, buildSortBySchema } = require('./common');

const GENRE_SORT_FIELDS = ['name', 'bookCount', 'createdAt', 'updatedAt'];

const createGenreSchema = z.object({
  name:        z.string().trim().min(1, 'Genre name is required').max(50),
  description: z.string().trim().max(500).optional().default(''),
  parentGenre: objectId.optional(),
  isActive:    z.boolean().optional().default(true),
});

const updateGenreSchema = z
  .object({
    name:        z.string().trim().min(1).max(50).optional(),
    description: z.string().trim().max(500).optional(),
    parentGenre: objectId.nullable().optional(),
    isActive:    z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listGenresSchema = z.object({
  page:     pageSchema,
  limit:    limitSchema,
  isActive: isActiveSchema,
  q:        z.string().trim().max(200).optional(),
  sortBy:   buildSortBySchema(GENRE_SORT_FIELDS),
});

const genreIdParamSchema   = z.object({ id: objectId });
const genreSlugParamSchema = z.object({ slug: slugParam });

module.exports = {
  createGenreSchema,
  updateGenreSchema,
  listGenresSchema,
  genreIdParamSchema,
  genreSlugParamSchema,
  GENRE_SORT_FIELDS,
};
