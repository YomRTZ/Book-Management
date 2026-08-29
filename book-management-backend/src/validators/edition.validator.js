'use strict';

const { z } = require('zod');
const { objectId, pageSchema, limitSchema, isActiveSchema, buildSortBySchema } = require('./common');

const EDITION_SORT_FIELDS = [
  'price', 'editionNumber', 'publicationDate',
  'salesCount', 'stock', 'averageRating', 'createdAt', 'updatedAt',
];

const dimensionsSchema = z
  .object({
    height:    z.number().min(0).optional(),
    width:     z.number().min(0).optional(),
    thickness: z.number().min(0).optional(),
    unit:      z.enum(['cm', 'in']).optional().default('cm'),
  })
  .optional();

const copyNumberRangeSchema = z
  .object({
    start: z.number().int().min(1),
    end:   z.number().int().min(1),
  })
  .refine((d) => d.end >= d.start, { message: 'End copy number must be >= start' })
  .optional();

const EDITION_TYPES = [
  'First Edition', 'Second Edition', 'Third Edition', 'Revised Edition',
  'Expanded Edition', 'Special Edition', 'Limited Edition',
  "Collector's Edition", 'Anniversary Edition', 'International Edition',
];

const SPECIAL_FEATURES = [
  'Signed Copy', 'Limited Edition', 'Numbered Copy', 'Illustrated', 'Annotated',
  'Special Foreword', 'Bonus Content', 'Exclusive Introduction',
  'Author Commentary', 'Deleted Scenes',
];

const createEditionSchema = z.object({
  // Required references
  book:            objectId,
  publisher:       objectId,
  language:        objectId,
  format:          objectId,
  currency:        objectId,
  status:          objectId,

  // Edition identity
  editionNumber: z.number().int().min(1, 'Edition number must be at least 1'),
  editionType:   z.enum(EDITION_TYPES).optional().default('First Edition'),
  editionName:   z.string().trim().max(100).optional(),

  // ISBNs (all optional, sparse-unique in DB)
  isbn10: z.string().regex(/^\d{10}$/, 'ISBN-10 must be exactly 10 digits').optional(),
  isbn13: z.string().regex(/^\d{13}$/, 'ISBN-13 must be exactly 13 digits').optional(),
  asin:   z.string().trim().max(20).optional(),

  // Content
  title:            z.string().trim().max(200).optional(),
  subtitle:         z.string().trim().max(200).optional(),
  description:      z.string().trim().max(5000).optional().default(''),
  shortDescription: z.string().trim().max(500).optional().default(''),

  // Physical
  pages:      z.number().int().min(1).max(10000),
  dimensions: dimensionsSchema,
  weight:     z.number().min(0).optional(),

  // Pricing
  price:         z.number().min(0, 'Price cannot be negative'),
  originalPrice: z.number().min(0).optional(),

  // Inventory
  stock:         z.number().int().min(0).optional().default(0),
  reservedStock: z.number().int().min(0).optional().default(0),

  // Publishing
  publicationDate: z.coerce.date(),
  releaseDate:     z.coerce.date().optional(),
  isReprint:       z.boolean().optional().default(false),
  reprintDate:     z.coerce.date().optional(),

  // Special editions
  specialFeatures:   z.array(z.enum(SPECIAL_FEATURES)).optional().default([]),
  isSigned:          z.boolean().optional().default(false),
  isNumbered:        z.boolean().optional().default(false),
  totalCopiesInRun:  z.number().int().min(1).optional(),
  copyNumberRange:   copyNumberRangeSchema,

  // Media
  coverImage:  z.string().trim().max(500).optional(),
  coverImages: z.array(z.string().trim().max(500)).optional().default([]),

  isActive: z.boolean().optional().default(true),
});

const updateEditionSchema = z
  .object({
    publisher:        objectId.optional(),
    language:         objectId.optional(),
    format:           objectId.optional(),
    currency:         objectId.optional(),
    status:           objectId.optional(),
    editionType:      z.enum(EDITION_TYPES).optional(),
    editionName:      z.string().trim().max(100).optional(),
    isbn10:           z.string().regex(/^\d{10}$/).optional(),
    isbn13:           z.string().regex(/^\d{13}$/).optional(),
    asin:             z.string().trim().max(20).optional(),
    title:            z.string().trim().max(200).optional(),
    subtitle:         z.string().trim().max(200).optional(),
    description:      z.string().trim().max(5000).optional(),
    shortDescription: z.string().trim().max(500).optional(),
    pages:            z.number().int().min(1).max(10000).optional(),
    dimensions:       dimensionsSchema,
    weight:           z.number().min(0).optional(),
    price:            z.number().min(0).optional(),
    originalPrice:    z.number().min(0).optional(),
    stock:            z.number().int().min(0).optional(),
    reservedStock:    z.number().int().min(0).optional(),
    releaseDate:      z.coerce.date().optional(),
    isReprint:        z.boolean().optional(),
    reprintDate:      z.coerce.date().optional(),
    specialFeatures:  z.array(z.enum(SPECIAL_FEATURES)).optional(),
    isSigned:         z.boolean().optional(),
    isNumbered:       z.boolean().optional(),
    totalCopiesInRun: z.number().int().min(1).optional(),
    copyNumberRange:  copyNumberRangeSchema,
    coverImage:       z.string().trim().max(500).optional(),
    coverImages:      z.array(z.string().trim().max(500)).optional(),
    isBestSeller:     z.boolean().optional(),
    bestSellerRank:   z.number().int().min(1).optional(),
    isActive:         z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listEditionsSchema = z.object({
  page:        pageSchema,
  limit:       limitSchema,
  book:        objectId.optional(),
  publisher:   objectId.optional(),
  language:    objectId.optional(),
  format:      objectId.optional(),
  status:      objectId.optional(),
  isActive:    isActiveSchema,
  isPublished: z.enum(['true', 'false']).optional().transform((v) => (v === undefined ? undefined : v === 'true')),
  minPrice:    z.preprocess((v) => (v !== undefined ? Number(v) : undefined), z.number().min(0).optional()),
  maxPrice:    z.preprocess((v) => (v !== undefined ? Number(v) : undefined), z.number().min(0).optional()),
  sortBy:      buildSortBySchema(EDITION_SORT_FIELDS),
});

const editionIdParamSchema  = z.object({ id: objectId });
const isbnParamSchema       = z.object({
  isbn: z.string().trim().min(10).max(20),
});

module.exports = {
  createEditionSchema,
  updateEditionSchema,
  listEditionsSchema,
  editionIdParamSchema,
  isbnParamSchema,
  EDITION_SORT_FIELDS,
};
