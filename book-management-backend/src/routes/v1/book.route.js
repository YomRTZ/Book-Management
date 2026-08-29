'use strict';

const { Router } = require('express');
const controller = require('../../controllers/book.controller');
const validate   = require('../../middlewares/validation.middleware');
const {
  createBookSchema,
  updateBookSchema,
  listBooksSchema,
  bookIdParamSchema,
  bookSlugParamSchema,
} = require('../../validators/book.validator');

const router = Router();

// GET /books  POST /books
/**
 * @openapi
 * /books:
 *   get:
 *     tags: [Books]
 *     summary: List books
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *       - $ref: '#/components/parameters/IsActiveParam'
 *       - name: author
 *         in: query
 *         schema: { type: string }
 *         description: Filter by author ObjectId
 *       - name: genres
 *         in: query
 *         schema: { type: string }
 *         description: Comma-separated genre ObjectIds
 *       - name: sortBy
 *         in: query
 *         schema: { type: string, example: 'popularityScore:desc' }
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
 *                   items: { $ref: '#/components/schemas/Book' }
 *                 meta: { $ref: '#/components/schemas/PaginationMeta' }
 *   post:
 *     tags: [Books]
 *     summary: Create a book
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateBookRequest' }
 *     responses:
 *       201:
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/Book' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router
  .route('/')
  .get(validate(listBooksSchema, 'query'), controller.listBooks)
  .post(validate(createBookSchema, 'body'), controller.createBook);

// GET /books/slug/:slug
/**
 * @openapi
 * /books/slug/{slug}:
 *   get:
 *     tags: [Books]
 *     summary: Get book by slug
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
 *                 data: { $ref: '#/components/schemas/Book' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/slug/:slug', validate(bookSlugParamSchema, 'params'), controller.getBookBySlug);

// GET /books/:id  PATCH /books/:id  DELETE /books/:id
/**
 * @openapi
 * /books/{id}:
 *   get:
 *     tags: [Books]
 *     summary: Get book by ID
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
 *                 data: { $ref: '#/components/schemas/Book' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Books]
 *     summary: Update a book
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/UpdateBookRequest' }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/Book' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   delete:
 *     tags: [Books]
 *     summary: Soft-delete a book
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: Soft-deleted successfully
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router
  .route('/:id')
  .get(validate(bookIdParamSchema, 'params'), controller.getBookById)
  .patch(
    validate(bookIdParamSchema, 'params'),
    validate(updateBookSchema, 'body'),
    controller.updateBook
  )
  .delete(validate(bookIdParamSchema, 'params'), controller.deleteBook);

// DELETE /books/:id/permanent
/**
 * @openapi
 * /books/{id}/permanent:
 *   delete:
 *     tags: [Books]
 *     summary: Permanently delete a book
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: Permanently deleted
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.delete('/:id/permanent', validate(bookIdParamSchema, 'params'), controller.hardDeleteBook);

module.exports = router;
