'use strict';

const { Router } = require('express');
const controller = require('../../controllers/format.controller');
const validate   = require('../../middlewares/validation.middleware');
const {
  createFormatSchema,
  updateFormatSchema,
  listFormatsSchema,
  formatIdParamSchema,
  formatSlugParamSchema,
} = require('../../validators/format.validator');

const router = Router();

// GET /formats/active
/**
 * @openapi
 * /formats/active:
 *   get:
 *     tags: [Formats]
 *     summary: Get all active formats (no pagination)
 *     responses:
 *       200: { description: OK }
 */
router.get('/active', controller.getAllActive);

// GET /formats/slug/:slug
/**
 * @openapi
 * /formats/slug/{slug}:
 *   get:
 *     tags: [Formats]
 *     summary: Get format by slug
 *     parameters:
 *       - $ref: '#/components/parameters/SlugParam'
 *     responses:
 *       200: { description: OK }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/slug/:slug', validate(formatSlugParamSchema, 'params'), controller.getFormatBySlug);

// GET /formats  POST /formats
/**
 * @openapi
 * /formats:
 *   get:
 *     tags: [Formats]
 *     summary: List formats
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/IsActiveParam'
 *       - name: isDigital
 *         in: query
 *         schema: { type: string, enum: [true, false] }
 *       - name: isPhysical
 *         in: query
 *         schema: { type: string, enum: [true, false] }
 *     responses:
 *       200: { description: OK }
 *   post:
 *     tags: [Formats]
 *     summary: Create a format
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object }
 *     responses:
 *       201: { description: Created }
 *       400: { $ref: '#/components/responses/BadRequest' }
 */
router
  .route('/')
  .get(validate(listFormatsSchema, 'query'), controller.listFormats)
  .post(validate(createFormatSchema, 'body'), controller.createFormat);

// GET /formats/:id  PATCH /formats/:id  DELETE /formats/:id
/**
 * @openapi
 * /formats/{id}:
 *   get:
 *     tags: [Formats]
 *     summary: Get format by ID
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: OK }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Formats]
 *     summary: Update a format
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
 *     tags: [Formats]
 *     summary: Deactivate a format
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: Deactivated }
 */
router
  .route('/:id')
  .get(validate(formatIdParamSchema, 'params'), controller.getFormatById)
  .patch(
    validate(formatIdParamSchema, 'params'),
    validate(updateFormatSchema, 'body'),
    controller.updateFormat
  )
  .delete(validate(formatIdParamSchema, 'params'), controller.deleteFormat);

// DELETE /formats/:id/permanent
router.delete('/:id/permanent', validate(formatIdParamSchema, 'params'), controller.hardDeleteFormat);

module.exports = router;
