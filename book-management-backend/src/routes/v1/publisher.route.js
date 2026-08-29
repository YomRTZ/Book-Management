'use strict';

const { Router } = require('express');
const controller = require('../../controllers/publisher.controller');
const validate   = require('../../middlewares/validation.middleware');
const {
  createPublisherSchema,
  updatePublisherSchema,
  listPublishersSchema,
  publisherIdParamSchema,
  publisherSlugParamSchema,
} = require('../../validators/publisher.validator');

const router = Router();

// GET /publishers/slug/:slug
/**
 * @openapi
 * /publishers/slug/{slug}:
 *   get:
 *     tags: [Publishers]
 *     summary: Get publisher by slug
 *     parameters:
 *       - $ref: '#/components/parameters/SlugParam'
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/Publisher' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/slug/:slug', validate(publisherSlugParamSchema, 'params'), controller.getPublisherBySlug);

// GET /publishers  POST /publishers
/**
 * @openapi
 * /publishers:
 *   get:
 *     tags: [Publishers]
 *     summary: List publishers
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *       - $ref: '#/components/parameters/IsActiveParam'
 *       - name: country
 *         in: query
 *         schema: { type: string }
 *         description: Filter by country
 *       - name: sortBy
 *         in: query
 *         schema: { type: string, example: 'editionCount:desc' }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Publisher' }
 *                 meta: { $ref: '#/components/schemas/PaginationMeta' }
 *   post:
 *     tags: [Publishers]
 *     summary: Create a publisher
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreatePublisherRequest' }
 *     responses:
 *       201:
 *         description: Created
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router
  .route('/')
  .get(validate(listPublishersSchema, 'query'), controller.listPublishers)
  .post(validate(createPublisherSchema, 'body'), controller.createPublisher);

// GET /publishers/:id  PATCH /publishers/:id  DELETE /publishers/:id
/**
 * @openapi
 * /publishers/{id}:
 *   get:
 *     tags: [Publishers]
 *     summary: Get publisher by ID
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/Publisher' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Publishers]
 *     summary: Update a publisher
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               name:        { type: string }
 *               description: { type: string }
 *               isActive:    { type: boolean }
 *     responses:
 *       200:
 *         description: OK
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   delete:
 *     tags: [Publishers]
 *     summary: Deactivate (soft-delete) a publisher
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: Deactivated
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router
  .route('/:id')
  .get(validate(publisherIdParamSchema, 'params'), controller.getPublisherById)
  .patch(
    validate(publisherIdParamSchema, 'params'),
    validate(updatePublisherSchema, 'body'),
    controller.updatePublisher
  )
  .delete(validate(publisherIdParamSchema, 'params'), controller.deletePublisher);

// DELETE /publishers/:id/permanent
/**
 * @openapi
 * /publishers/{id}/permanent:
 *   delete:
 *     tags: [Publishers]
 *     summary: Permanently delete a publisher
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: Permanently deleted
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.delete('/:id/permanent', validate(publisherIdParamSchema, 'params'), controller.hardDeletePublisher);

module.exports = router;
