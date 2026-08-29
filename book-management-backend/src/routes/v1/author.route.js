'use strict';

const { Router } = require('express');
const controller = require('../../controllers/author.controller');
const validate   = require('../../middlewares/validation.middleware');
const {
  createAuthorSchema,
  updateAuthorSchema,
  listAuthorsSchema,
  authorIdParamSchema,
} = require('../../validators/author.validator');

const router = Router();

// GET /authors/popular
/**
 * @openapi
 * /authors/popular:
 *   get:
 *     tags: [Authors]
 *     summary: Get popular authors
 *     parameters:
 *       - name: limit
 *         in: query
 *         schema: { type: integer, default: 10 }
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
 *                   items: { $ref: '#/components/schemas/Author' }
 */
router.get('/popular', controller.getPopularAuthors);

// GET /authors  POST /authors
/**
 * @openapi
 * /authors:
 *   get:
 *     tags: [Authors]
 *     summary: List authors
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *       - $ref: '#/components/parameters/IsActiveParam'
 *       - name: sortBy
 *         in: query
 *         schema: { type: string, example: 'bookCount:desc' }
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
 *                   items: { $ref: '#/components/schemas/Author' }
 *                 meta: { $ref: '#/components/schemas/PaginationMeta' }
 *   post:
 *     tags: [Authors]
 *     summary: Create an author
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateAuthorRequest' }
 *     responses:
 *       201:
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/Author' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 */
router
  .route('/')
  .get(validate(listAuthorsSchema, 'query'), controller.listAuthors)
  .post(validate(createAuthorSchema, 'body'), controller.createAuthor);

// GET /authors/:id  PATCH /authors/:id  DELETE /authors/:id
/**
 * @openapi
 * /authors/{id}:
 *   get:
 *     tags: [Authors]
 *     summary: Get author by ID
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
 *                 data: { $ref: '#/components/schemas/Author' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Authors]
 *     summary: Update an author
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
 *               firstName: { type: string }
 *               lastName:  { type: string }
 *               biography: { type: string }
 *               isActive:  { type: boolean }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/Author' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   delete:
 *     tags: [Authors]
 *     summary: Soft-delete an author
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: Soft-deleted
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router
  .route('/:id')
  .get(validate(authorIdParamSchema, 'params'), controller.getAuthorById)
  .patch(
    validate(authorIdParamSchema, 'params'),
    validate(updateAuthorSchema, 'body'),
    controller.updateAuthor
  )
  .delete(validate(authorIdParamSchema, 'params'), controller.deleteAuthor);

// DELETE /authors/:id/permanent
/**
 * @openapi
 * /authors/{id}/permanent:
 *   delete:
 *     tags: [Authors]
 *     summary: Permanently delete an author
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: Permanently deleted
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.delete('/:id/permanent', validate(authorIdParamSchema, 'params'), controller.hardDeleteAuthor);

module.exports = router;
