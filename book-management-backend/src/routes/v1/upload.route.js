'use strict';

const { Router } = require('express');
const controller = require('../../controllers/upload.controller');
const validate   = require('../../middlewares/validation.middleware');
const { upload, uploadSingle } = require('../../middlewares/upload.middleware');
const { objectId } = require('../../validators/common');
const { z } = require('zod');

const router = Router();

const idParam = z.object({ id: objectId });

// PATCH /uploads/books/:id/cover
/**
 * @openapi
 * /uploads/books/{id}/cover:
 *   patch:
 *     tags: [Uploads]
 *     summary: Upload or replace a book's cover image
 *     consumes: [multipart/form-data]
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               coverImage: { type: string, format: binary }
 *     responses:
 *       200: { description: Uploaded }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.patch(
  '/books/:id/cover',
  validate(idParam, 'params'),
  uploadSingle(upload.book, 'coverImage'),
  controller.uploadBookCover
);

// PATCH /uploads/authors/:id/photo
/**
 * @openapi
 * /uploads/authors/{id}/photo:
 *   patch:
 *     tags: [Uploads]
 *     summary: Upload or replace an author's photo
 *     consumes: [multipart/form-data]
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               photo: { type: string, format: binary }
 *     responses:
 *       200: { description: Uploaded }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.patch(
  '/authors/:id/photo',
  validate(idParam, 'params'),
  uploadSingle(upload.author, 'photo'),
  controller.uploadAuthorPhoto
);

// PATCH /uploads/publishers/:id/logo
/**
 * @openapi
 * /uploads/publishers/{id}/logo:
 *   patch:
 *     tags: [Uploads]
 *     summary: Upload or replace a publisher's logo
 *     consumes: [multipart/form-data]
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               logo: { type: string, format: binary }
 *     responses:
 *       200: { description: Uploaded }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.patch(
  '/publishers/:id/logo',
  validate(idParam, 'params'),
  uploadSingle(upload.publisher, 'logo'),
  controller.uploadPublisherLogo
);

// PATCH /uploads/editions/:id/cover
/**
 * @openapi
 * /uploads/editions/{id}/cover:
 *   patch:
 *     tags: [Uploads]
 *     summary: Upload or replace an edition's cover image
 *     consumes: [multipart/form-data]
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               coverImage: { type: string, format: binary }
 *     responses:
 *       200: { description: Uploaded }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.patch(
  '/editions/:id/cover',
  validate(idParam, 'params'),
  uploadSingle(upload.edition, 'coverImage'),
  controller.uploadEditionCover
);

module.exports = router;
