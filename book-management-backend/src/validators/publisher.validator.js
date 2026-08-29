'use strict';

const { z } = require('zod');
const { objectId, pageSchema, limitSchema, isActiveSchema, slugParam, buildSortBySchema } = require('./common');

const PUBLISHER_SORT_FIELDS = ['name', 'editionCount', 'foundedYear', 'createdAt', 'updatedAt'];

const addressSchema = z
  .object({
    street:  z.string().trim().max(100).optional(),
    city:    z.string().trim().max(50).optional(),
    state:   z.string().trim().max(50).optional(),
    country: z.string().trim().max(50).optional(),
    zipCode: z.string().trim().max(20).optional(),
  })
  .optional();

const createPublisherSchema = z.object({
  name:        z.string().trim().min(1, 'Publisher name is required').max(100),
  description: z.string().trim().max(1000).optional().default(''),
  email:       z.string().trim().email().optional(),
  website:     z.string().trim().url('Must be a valid URL').optional(),
  phone:       z.string().trim().max(20).optional(),
  address:     addressSchema,
  foundedYear: z.number().int().min(1000).max(new Date().getFullYear()).optional(),
  logo:        z.string().trim().max(500).optional(),
  isActive:    z.boolean().optional().default(true),
});

const updatePublisherSchema = z
  .object({
    name:        z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().max(1000).optional(),
    email:       z.string().trim().email().optional(),
    website:     z.string().trim().url().optional(),
    phone:       z.string().trim().max(20).optional(),
    address:     addressSchema,
    foundedYear: z.number().int().min(1000).max(new Date().getFullYear()).optional(),
    logo:        z.string().trim().max(500).optional(),
    isActive:    z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listPublishersSchema = z.object({
  page:     pageSchema,
  limit:    limitSchema,
  q:        z.string().trim().max(200).optional(),
  isActive: isActiveSchema,
  country:  z.string().trim().max(50).optional(),
  sortBy:   buildSortBySchema(PUBLISHER_SORT_FIELDS),
});

const publisherIdParamSchema   = z.object({ id: objectId });
const publisherSlugParamSchema = z.object({ slug: slugParam });

module.exports = {
  createPublisherSchema,
  updatePublisherSchema,
  listPublishersSchema,
  publisherIdParamSchema,
  publisherSlugParamSchema,
  PUBLISHER_SORT_FIELDS,
};
