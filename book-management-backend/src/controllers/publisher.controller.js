'use strict';

const publisherService = require('../services/publisher.service');
const ApiResponse      = require('../utils/ApiResponse');

const createPublisher = async (req, res, next) => {
  try {
    const publisher = await publisherService.createPublisher(req.body);
    return ApiResponse.created(res, publisher, 'Publisher created successfully');
  } catch (err) {
    return next(err);
  }
};

const listPublishers = async (req, res, next) => {
  try {
    const { publishers, meta } = await publisherService.listPublishers(req.validatedQuery || req.query);
    return ApiResponse.success(res, publishers, 'Publishers retrieved successfully', 200, meta);
  } catch (err) {
    return next(err);
  }
};

const getPublisherById = async (req, res, next) => {
  try {
    const { id }      = req.validatedParams || req.params;
    const publisher   = await publisherService.getPublisherById(id);
    return ApiResponse.success(res, publisher, 'Publisher retrieved successfully');
  } catch (err) {
    return next(err);
  }
};

const getPublisherBySlug = async (req, res, next) => {
  try {
    const { slug }  = req.validatedParams || req.params;
    const publisher = await publisherService.getPublisherBySlug(slug);
    return ApiResponse.success(res, publisher, 'Publisher retrieved successfully');
  } catch (err) {
    return next(err);
  }
};

const updatePublisher = async (req, res, next) => {
  try {
    const { id }    = req.validatedParams || req.params;
    const publisher = await publisherService.updatePublisher(id, req.body);
    return ApiResponse.success(res, publisher, 'Publisher updated successfully');
  } catch (err) {
    return next(err);
  }
};

const deletePublisher = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await publisherService.deletePublisher(id);
    return ApiResponse.success(res, null, 'Publisher deactivated successfully');
  } catch (err) {
    return next(err);
  }
};

const hardDeletePublisher = async (req, res, next) => {
  try {
    const { id } = req.validatedParams || req.params;
    await publisherService.hardDeletePublisher(id);
    return ApiResponse.success(res, null, 'Publisher permanently deleted');
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createPublisher,
  listPublishers,
  getPublisherById,
  getPublisherBySlug,
  updatePublisher,
  deletePublisher,
  hardDeletePublisher,
};
