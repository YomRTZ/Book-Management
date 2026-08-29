'use strict';

const { Router } = require('express');
const controller = require('../../controllers/genre.controller');
const validate   = require('../../middlewares/validation.middleware');
const {
  createGenreSchema,
  updateGenreSchema,
  listGenresSchema,
  genreIdParamSchema,
  genreSlugParamSchema,
} = require('../../validators/genre.validator');

const router = Router();

// GET /genres/tree
/**
 * @openapi
 * /genres/tree:
 *   get:
 *     tags: [Genres]
 *     summary: Get the full genre hierarchy tree
 *     responses:
 *       200:
 *         description: Nested genre tree
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Genre' }
 */
router.get('/tree', controller.getGenreTree);

// GET /genres/popular
/**
 * @openapi
 * /genres/popular:
 *   get:
 *     tags: [Genres]
 *     summary: Get most-used genres
 *     parameters:
 *       - name: limit
 *         in: query
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/popular', controller.getPopularGenres);

// GET /genres/slug/:slug
/**
 * @openapi
 * /genres/slug/{slug}:
 *   get:
 *     tags: [Genres]
 *     summary: Get genre by slug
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
 *                 data: { $ref: '#/components/schemas/Genre' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/slug/:slug', validate(genreSlugParamSchema, 'params'), controller.getGenreBySlug);

// GET /genres  POST /genres
/**
 * @openapi
 * /genres:
 *   get:
 *     tags: [Genres]
 *     summary: List genres
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/IsActiveParam'
 *       - $ref: '#/components/parameters/SearchParam'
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
 *                   items: { $ref: '#/components/schemas/Genre' }
 *                 meta: { $ref: '#/components/schemas/PaginationMeta' }
 *   post:
 *     tags: [Genres]
 *     summary: Create a genre
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateGenreRequest' }
 *     responses:
 *       201:
 *         description: Created
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
router
  .route('/')
  .get(validate(listGenresSchema, 'query'), controller.listGenres)
  .post(validate(createGenreSchema, 'body'), controller.createGenre);

// GET /genres/:id  PATCH /genres/:id  DELETE /genres/:id
/**
 * @openapi
 * /genres/{id}:
 *   get:
 *     tags: [Genres]
 *     summary: Get genre by ID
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
 *                 data: { $ref: '#/components/schemas/Genre' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Genres]
 *     summary: Update a genre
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
 *     tags: [Genres]
 *     summary: Soft-delete a genre
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: Soft-deleted
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router
  .route('/:id')
  .get(validate(genreIdParamSchema, 'params'), controller.getGenreById)
  .patch(
    validate(genreIdParamSchema, 'params'),
    validate(updateGenreSchema, 'body'),
    controller.updateGenre
  )
  .delete(validate(genreIdParamSchema, 'params'), controller.deleteGenre);

// DELETE /genres/:id/permanent
/**
 * @openapi
 * /genres/{id}/permanent:
 *   delete:
 *     tags: [Genres]
 *     summary: Permanently delete a genre
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: Permanently deleted
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.delete('/:id/permanent', validate(genreIdParamSchema, 'params'), controller.hardDeleteGenre);

module.exports = router;
