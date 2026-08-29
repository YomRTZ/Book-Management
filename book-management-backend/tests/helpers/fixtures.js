'use strict';

const Author    = require('../../src/models/author.model');
const Genre     = require('../../src/models/genre.model');
const Publisher = require('../../src/models/publisher.model');

async function createAuthor(overrides = {}) {
  return Author.create({
    firstName:   'Jane',
    lastName:    'Austen',
    nationality: 'British',
    ...overrides,
  });
}

async function createGenre(overrides = {}) {
  return Genre.create({
    name: `Fiction-${Date.now()}`,
    ...overrides,
  });
}

async function createPublisher(overrides = {}) {
  return Publisher.create({
    name: `Publisher-${Date.now()}`,
    ...overrides,
  });
}

function bookPayload(authorId, genreIds = [], overrides = {}) {
  return {
    title:            `Test Book ${Date.now()}`,
    subtitle:         'A subtitle',
    author:           authorId,
    genres:           genreIds,
    description:      'A test description for this book.',
    shortDescription: 'Short desc.',
    isActive:         true,
    ...overrides,
  };
}

module.exports = { createAuthor, createGenre, createPublisher, bookPayload };
