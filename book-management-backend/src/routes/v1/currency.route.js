'use strict';

const { Router } = require('express');
const controller = require('../../controllers/currency.controller');
const validate   = require('../../middlewares/validation.middleware');
const {
  createCurrencySchema,
  updateCurrencySchema,
  listCurrenciesSchema,
  currencyIdParamSchema,
  currencyCodeParamSchema,
} = require('../../validators/currency.validator');

const router = Router();

// GET /currencies/active
/**
 * @openapi
 * /currencies/active:
 *   get:
 *     tags: [Currencies]
 *     summary: Get all active currencies (no pagination)
 *     responses:
 *       200: { description: OK }
 */
router.get('/active', controller.getAllActive);

// GET /currencies/base
/**
 * @openapi
 * /currencies/base:
 *   get:
 *     tags: [Currencies]
 *     summary: Get the base currency (exchangeRate = 1)
 *     responses:
 *       200: { description: OK }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/base', controller.getBaseCurrency);

// GET /currencies/code/:code
/**
 * @openapi
 * /currencies/code/{code}:
 *   get:
 *     tags: [Currencies]
 *     summary: Get currency by ISO 4217 code (e.g. USD, EUR)
 *     parameters:
 *       - name: code
 *         in: path
 *         required: true
 *         schema: { type: string, minLength: 3, maxLength: 3, example: USD }
 *     responses:
 *       200: { description: OK }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/code/:code', validate(currencyCodeParamSchema, 'params'), controller.getCurrencyByCode);

// GET /currencies  POST /currencies
/**
 * @openapi
 * /currencies:
 *   get:
 *     tags: [Currencies]
 *     summary: List currencies
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/IsActiveParam'
 *     responses:
 *       200: { description: OK }
 *   post:
 *     tags: [Currencies]
 *     summary: Create a currency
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
  .get(validate(listCurrenciesSchema, 'query'), controller.listCurrencies)
  .post(validate(createCurrencySchema, 'body'), controller.createCurrency);

// GET /currencies/:id  PATCH /currencies/:id  DELETE /currencies/:id
/**
 * @openapi
 * /currencies/{id}:
 *   get:
 *     tags: [Currencies]
 *     summary: Get currency by ID
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: OK }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Currencies]
 *     summary: Update a currency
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
 *     tags: [Currencies]
 *     summary: Deactivate a currency
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200: { description: Deactivated }
 */
router
  .route('/:id')
  .get(validate(currencyIdParamSchema, 'params'), controller.getCurrencyById)
  .patch(
    validate(currencyIdParamSchema, 'params'),
    validate(updateCurrencySchema, 'body'),
    controller.updateCurrency
  )
  .delete(validate(currencyIdParamSchema, 'params'), controller.deleteCurrency);

// DELETE /currencies/:id/permanent
router.delete('/:id/permanent', validate(currencyIdParamSchema, 'params'), controller.hardDeleteCurrency);

module.exports = router;
