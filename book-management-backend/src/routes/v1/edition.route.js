'use strict';

const { Router } = require('express');
const controller = require('../../controllers/edition.controller');
const validate   = require('../../middlewares/validation.middleware');
const {
  createEditionSchema,
  updateEditionSchema,
  listEditionsSchema,
  editionIdParamSchema,
  isbnParamSchema,
} = require('../../validators/edition.validator');

const router = Router();

// GET /editions/isbn/:isbn
/**
 * @openapi
 * /editions/isbn/{isbn}:
 *   get:
 *     tags: [Editions]
 *     summary: Get edition by ISBN-10, ISBN-13, or ASIN
 *     parameters:
 *       - name: isbn
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/isbn/:isbn', validate(isbnParamSchema, 'params'), controller.getEditionByISBN);

// GET /editions/book/:id/available
/**
 * @openapi
 * /editions/book/{id}/available:
 *   get:
 *     tags: [Editions]
 *     summary: Get all available (in-stock, published) editions for a book
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: OK }
 */
router.get('/book/:id/available', validate(editionIdParamSchema, 'params'), controller.getAvailableEditions);

// GET /editions/book/:id/price-range
/**
 * @openapi
 * /editions/book/{id}/price-range:
 *   get:
 *     tags: [Editions]
 *     summary: Get min/max/avg price range for all editions of a book
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: OK }
 */
router.get('/book/:id/price-range', validate(editionIdParamSchema, 'params'), controller.getPriceRange);

// GET /editions  POST /editions
/**
 * @openapi
 * /editions:
 *   get:
 *     tags: [Editions]
 *     summary: List editions with filters
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/IsActiveParam'
 *       - name: book
 *         in: query
 *         schema: { type: string }
 *         description: Filter by book ObjectId
 *       - name: publisher
 *         in: query
 *         schema: { type: string }
 *       - name: language
 *         in: query
 *         schema: { type: string }
 *       - name: format
 *         in: query
 *         schema: { type: string }
 *       - name: status
 *         in: query
 *         schema: { type: string }
 *       - name: isPublished
 *         in: query
 *         schema: { type: string, enum: [true, false] }
 *       - name: minPrice
 *         in: query
 *         schema: { type: number }
 *       - name: maxPrice
 *         in: query
 *         schema: { type: number }
 *       - name: sortBy
 *         in: query
 *         schema: { type: string, example: 'price:asc' }
 *     responses:
 *       200: { description: OK }
 *   post:
 *     tags: [Editions]
 *     summary: Create an edition
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object }
 *     responses:
 *       201: { description: Created }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router
  .route('/')
  .get(validate(listEditionsSchema, 'query'), controller.listEditions)
  .post(validate(createEditionSchema, 'body'), controller.createEdition);

// GET /editions/:id  PATCH /editions/:id  DELETE /editions/:id
/**
 * @openapi
 * /editions/{id}:
 *   get:
 *     tags: [Editions]
 *     summary: Get edition by ID
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: OK }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Editions]
 *     summary: Update an edition
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object }
 *     responses:
 *       200: { description: OK }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   delete:
 *     tags: [Editions]
 *     summary: Soft-delete an edition
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: Soft-deleted }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router
  .route('/:id')
  .get(validate(editionIdParamSchema, 'params'), controller.getEditionById)
  .patch(
    validate(editionIdParamSchema, 'params'),
    validate(updateEditionSchema, 'body'),
    controller.updateEdition
  )
  .delete(validate(editionIdParamSchema, 'params'), controller.deleteEdition);

// DELETE /editions/:id/permanent
/**
 * @openapi
 * /editions/{id}/permanent:
 *   delete:
 *     tags: [Editions]
 *     summary: Permanently delete an edition
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: Permanently deleted }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.delete('/:id/permanent', validate(editionIdParamSchema, 'params'), controller.hardDeleteEdition);

module.exports = router;
