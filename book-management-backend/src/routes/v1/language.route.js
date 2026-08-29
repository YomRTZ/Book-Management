'use strict';

const { Router } = require('express');
const controller = require('../../controllers/language.controller');
const validate   = require('../../middlewares/validation.middleware');
const {
  createLanguageSchema,
  updateLanguageSchema,
  listLanguagesSchema,
  languageIdParamSchema,
} = require('../../validators/language.validator');

const router = Router();

// GET /languages/active
/**
 * @openapi
 * /languages/active:
 *   get:
 *     tags: [Languages]
 *     summary: Get all active languages (no pagination)
 *     responses:
 *       200: { description: OK }
 */
router.get('/active', controller.getAllActive);

// GET /languages  POST /languages
/**
 * @openapi
 * /languages:
 *   get:
 *     tags: [Languages]
 *     summary: List languages
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/IsActiveParam'
 *       - name: q
 *         in: query
 *         schema: { type: string }
 *         description: Search by name, native name, or code
 *       - name: direction
 *         in: query
 *         schema: { type: string, enum: [ltr, rtl] }
 *     responses:
 *       200: { description: OK }
 *   post:
 *     tags: [Languages]
 *     summary: Create a language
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
  .get(validate(listLanguagesSchema, 'query'), controller.listLanguages)
  .post(validate(createLanguageSchema, 'body'), controller.createLanguage);

// GET /languages/:id  PATCH /languages/:id  DELETE /languages/:id
/**
 * @openapi
 * /languages/{id}:
 *   get:
 *     tags: [Languages]
 *     summary: Get language by ID
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: OK }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Languages]
 *     summary: Update a language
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
 *     tags: [Languages]
 *     summary: Deactivate a language
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: Deactivated }
 */
router
  .route('/:id')
  .get(validate(languageIdParamSchema, 'params'), controller.getLanguageById)
  .patch(
    validate(languageIdParamSchema, 'params'),
    validate(updateLanguageSchema, 'body'),
    controller.updateLanguage
  )
  .delete(validate(languageIdParamSchema, 'params'), controller.deleteLanguage);

// DELETE /languages/:id/permanent
/**
 * @openapi
 * /languages/{id}/permanent:
 *   delete:
 *     tags: [Languages]
 *     summary: Permanently delete a language
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: Permanently deleted }
 */
router.delete('/:id/permanent', validate(languageIdParamSchema, 'params'), controller.hardDeleteLanguage);

module.exports = router;
