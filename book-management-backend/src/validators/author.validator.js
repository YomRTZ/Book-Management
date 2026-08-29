'use strict';

const { z } = require('zod');
const { objectId, pageSchema, limitSchema, isActiveSchema, buildSortBySchema } = require('./common');

const AUTHOR_SORT_FIELDS = ['firstName', 'lastName', 'bookCount', 'createdAt', 'updatedAt'];

const socialMediaSchema = z
  .object({
    twitter:   z.string().trim().max(50).optional(),
    facebook:  z.string().trim().url('Must be a valid URL').optional(),
    instagram: z.string().trim().max(50).optional(),
    linkedin:  z.string().trim().url('Must be a valid URL').optional(),
  })
  .optional();

const awardSchema = z.object({
  name:         z.string().trim().min(1).max(100),
  year:         z.number().int().min(1000).max(new Date().getFullYear()).optional(),
  organization: z.string().trim().max(100).optional(),
  description:  z.string().trim().max(500).optional(),
});

const createAuthorSchema = z
  .object({
    firstName:   z.string().trim().min(1, 'First name is required').max(100),
    lastName:    z.string().trim().min(1, 'Last name is required').max(100),
    biography:   z.string().trim().max(2000).optional().default(''),
    birthDate:   z.coerce.date().refine((d) => d < new Date(), { message: 'Birth date cannot be in the future' }).optional(),
    deathDate:   z.coerce.date().optional(),
    nationality: z.string().trim().max(50).optional(),
    email:       z.string().trim().email().optional(),
    website:     z.string().trim().url('Must be a valid URL').optional(),
    socialMedia: socialMediaSchema,
    awards:      z.array(awardSchema).optional().default([]),
    photo:       z.string().trim().max(500).optional(),
    isActive:    z.boolean().optional().default(true),
  })
  .refine(
    (data) => !data.deathDate || !data.birthDate || data.deathDate > data.birthDate,
    { message: 'Death date must be after birth date', path: ['deathDate'] }
  );

const updateAuthorSchema = z
  .object({
    firstName:   z.string().trim().min(1).max(100).optional(),
    lastName:    z.string().trim().min(1).max(100).optional(),
    biography:   z.string().trim().max(2000).optional(),
    birthDate:   z.coerce.date().optional(),
    deathDate:   z.coerce.date().optional(),
    nationality: z.string().trim().max(50).optional(),
    email:       z.string().trim().email().optional(),
    website:     z.string().trim().url().optional(),
    socialMedia: socialMediaSchema,
    awards:      z.array(awardSchema).optional(),
    photo:       z.string().trim().max(500).optional(),
    isActive:    z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listAuthorsSchema = z.object({
  page:     pageSchema,
  limit:    limitSchema,
  q:        z.string().trim().max(200).optional(),
  isActive: isActiveSchema,
  sortBy:   buildSortBySchema(AUTHOR_SORT_FIELDS),
});

const authorIdParamSchema = z.object({ id: objectId });

module.exports = {
  createAuthorSchema,
  updateAuthorSchema,
  listAuthorsSchema,
  authorIdParamSchema,
  AUTHOR_SORT_FIELDS,
};
