'use strict';

const { Router } = require('express');
const controller = require('../../controllers/bookStatus.controller');
const validate   = require('../../middlewares/validation.middleware');
const {
  createBookStatusSchema,
  updateBookStatusSchema,
  listBookStatusesSchema,
  bookStatusIdParamSchema,
  bookStatusSlugParamSchema,
} = require('../../validators/bookStatus.validator');

const router = Router();

// GET /book-statuses/active
/**
 * @openapi
 * /book-statuses/active:
 *   get:
 *     tags: [BookStatuses]
 *     summary: Get all active book statuses (no pagination)
 *     responses:
 *       200: { description: OK }
 */
router.get('/active', controller.getAllActive);

// GET /book-statuses/slug/:slug
/**
 * @openapi
 * /book-statuses/slug/{slug}:
 *   get:
 *     tags: [BookStatuses]
 *     summary: Get book status by slug
 *     parameters:
 *       - $ref: '#/components/parameters/SlugParam'
 *     responses:
 *       200: { description: OK }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/slug/:slug', validate(bookStatusSlugParamSchema, 'params'), controller.getBookStatusBySlug);

// GET /book-statuses  POST /book-statuses
/**
 * @openapi
 * /book-statuses:
 *   get:
 *     tags: [BookStatuses]
 *     summary: List book statuses
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/IsActiveParam'
 *     responses:
 *       200: { description: OK }
 *   post:
 *     tags: [BookStatuses]
 *     summary: Create a book status
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object }
 *     responses:
 *       201: { description: Created }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router
  .route('/')
  .get(validate(listBookStatusesSchema, 'query'), controller.listBookStatuses)
  .post(validate(createBookStatusSchema, 'body'), controller.createBookStatus);

// GET /book-statuses/:id  PATCH /book-statuses/:id  DELETE /book-statuses/:id
/**
 * @openapi
 * /book-statuses/{id}:
 *   get:
 *     tags: [BookStatuses]
 *     summary: Get book status by ID
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: OK }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [BookStatuses]
 *     summary: Update a book status
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object }
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [BookStatuses]
 *     summary: Deactivate a book status
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: Deactivated }
 */
router
  .route('/:id')
  .get(validate(bookStatusIdParamSchema, 'params'), controller.getBookStatusById)
  .patch(
    validate(bookStatusIdParamSchema, 'params'),
    validate(updateBookStatusSchema, 'body'),
    controller.updateBookStatus
  )
  .delete(validate(bookStatusIdParamSchema, 'params'), controller.deleteBookStatus);

// DELETE /book-statuses/:id/permanent
router.delete('/:id/permanent', validate(bookStatusIdParamSchema, 'params'), controller.hardDeleteBookStatus);

module.exports = router;
