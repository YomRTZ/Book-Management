'use strict';

const swaggerJsdoc = require('swagger-jsdoc');
const env = require('./environment');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Book Management API',
      version: '1.0.0',
      description:
        'REST API for managing books, authors, genres, and publishers. ' +
        'Built with Express 5, Mongoose 9, and Zod v4.',
      contact: { name: 'Rediet Tedila', url: 'https://github.com/YomRTZ/Book-Management-Backend' },
      license: { name: 'ISC' },
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}/api/v1`,
        description: 'Local development server',
      },
    ],
    tags: [
      { name: 'Books',        description: 'Book CRUD and listing' },
      { name: 'Authors',      description: 'Author CRUD and listing' },
      { name: 'Genres',       description: 'Genre CRUD, hierarchy tree, and listing' },
      { name: 'Publishers',   description: 'Publisher CRUD and listing' },
      { name: 'Editions',     description: 'Edition CRUD, ISBN lookup, price range, availability' },
      { name: 'Languages',    description: 'Language lookup table CRUD' },
      { name: 'Formats',      description: 'Format lookup table CRUD (physical/digital)' },
      { name: 'Currencies',   description: 'Currency lookup table CRUD and code lookup' },
      { name: 'BookStatuses', description: 'Book status lookup table CRUD' },
      { name: 'Uploads',     description: 'Image upload for book covers, author photos, publisher logos, edition covers' },
      { name: 'Health',      description: 'Server health check' },
    ],
    components: {
      parameters: {
        IdParam: {
          name: 'id',
          in: 'path',
          required: true,
          description: 'MongoDB ObjectId (24-character hex string)',
          schema: { type: 'string', pattern: '^[a-f\\d]{24}$', example: '64b8f3c2a1e9d4f0001b2c3d' },
        },
        SlugParam: {
          name: 'slug',
          in: 'path',
          required: true,
          description: 'URL-friendly slug',
          schema: { type: 'string', example: 'the-great-gatsby' },
        },
        PageParam: {
          name: 'page',
          in: 'query',
          schema: { type: 'integer', minimum: 1, default: 1 },
          description: 'Page number',
        },
        LimitParam: {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
          description: 'Number of results per page',
        },
        IsActiveParam: {
          name: 'isActive',
          in: 'query',
          schema: { type: 'string', enum: ['true', 'false'] },
          description: 'Filter by active status',
        },
        SearchParam: {
          name: 'q',
          in: 'query',
          schema: { type: 'string', maxLength: 200 },
          description: 'Full-text search query',
        },
      },
      schemas: {
        // Shared schemas
        ObjectId: {
          type: 'string',
          pattern: '^[a-f\\d]{24}$',
          example: '64b8f3c2a1e9d4f0001b2c3d',
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            totalDocs:   { type: 'integer', example: 42 },
            totalPages:  { type: 'integer', example: 5 },
            currentPage: { type: 'integer', example: 1 },
            limit:       { type: 'integer', example: 10 },
            hasNextPage: { type: 'boolean', example: true },
            hasPrevPage: { type: 'boolean', example: false },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validation failed' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field:   { type: 'string', example: 'title' },
                  message: { type: 'string', example: 'Title is required' },
                },
              },
            },
          },
        },

        // Book schemas
        BookBase: {
          type: 'object',
          properties: {
            id:               { $ref: '#/components/schemas/ObjectId' },
            title:            { type: 'string', example: 'The Great Gatsby' },
            subtitle:         { type: 'string', example: 'A Novel' },
            slug:             { type: 'string', example: 'the-great-gatsby' },
            description:      { type: 'string' },
            shortDescription: { type: 'string' },
            coverImage:       { type: 'string', example: 'cover.jpg' },
            totalEditions:    { type: 'integer', example: 3 },
            averageRating:    { type: 'number', example: 4.2 },
            totalReviews:     { type: 'integer', example: 150 },
            viewCount:        { type: 'integer', example: 1000 },
            popularityScore:  { type: 'number', example: 78.5 },
            isActive:         { type: 'boolean', example: true },
            createdAt:        { type: 'string', format: 'date-time' },
            updatedAt:        { type: 'string', format: 'date-time' },
          },
        },
        Book: {
          allOf: [
            { $ref: '#/components/schemas/BookBase' },
            {
              type: 'object',
              properties: {
                author: {
                  type: 'object',
                  properties: {
                    id:          { $ref: '#/components/schemas/ObjectId' },
                    firstName:   { type: 'string' },
                    lastName:    { type: 'string' },
                    fullName:    { type: 'string' },
                    photo:       { type: 'string' },
                    nationality: { type: 'string' },
                  },
                },
                genres: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id:          { $ref: '#/components/schemas/ObjectId' },
                      name:        { type: 'string' },
                      slug:        { type: 'string' },
                      description: { type: 'string' },
                    },
                  },
                },
              },
            },
          ],
        },
        CreateBookRequest: {
          type: 'object',
          required: ['title', 'author'],
          properties: {
            title:            { type: 'string', maxLength: 200, example: 'The Great Gatsby' },
            subtitle:         { type: 'string', maxLength: 200 },
            author:           { $ref: '#/components/schemas/ObjectId' },
            genres:           { type: 'array', items: { $ref: '#/components/schemas/ObjectId' }, maxItems: 20 },
            description:      { type: 'string', maxLength: 5000 },
            shortDescription: { type: 'string', maxLength: 500 },
            coverImage:       { type: 'string', maxLength: 500 },
            isActive:         { type: 'boolean', default: true },
          },
        },
        UpdateBookRequest: {
          type: 'object',
          minProperties: 1,
          properties: {
            title:            { type: 'string', maxLength: 200 },
            subtitle:         { type: 'string', maxLength: 200 },
            author:           { $ref: '#/components/schemas/ObjectId' },
            genres:           { type: 'array', items: { $ref: '#/components/schemas/ObjectId' }, maxItems: 20 },
            description:      { type: 'string', maxLength: 5000 },
            shortDescription: { type: 'string', maxLength: 500 },
            coverImage:       { type: 'string', maxLength: 500 },
            isActive:         { type: 'boolean' },
          },
        },

        // Author schemas
        Author: {
          type: 'object',
          properties: {
            id:          { $ref: '#/components/schemas/ObjectId' },
            firstName:   { type: 'string', example: 'F. Scott' },
            lastName:    { type: 'string', example: 'Fitzgerald' },
            fullName:    { type: 'string', example: 'F. Scott Fitzgerald' },
            biography:   { type: 'string' },
            birthDate:   { type: 'string', format: 'date' },
            deathDate:   { type: 'string', format: 'date' },
            nationality: { type: 'string', example: 'American' },
            email:       { type: 'string', format: 'email' },
            website:     { type: 'string', format: 'uri' },
            photo:       { type: 'string' },
            bookCount:   { type: 'integer', example: 5 },
            isActive:    { type: 'boolean' },
            awards:      { type: 'array', items: { type: 'object' } },
            socialMedia: { type: 'object' },
            createdAt:   { type: 'string', format: 'date-time' },
            updatedAt:   { type: 'string', format: 'date-time' },
          },
        },
        CreateAuthorRequest: {
          type: 'object',
          required: ['firstName', 'lastName'],
          properties: {
            firstName:   { type: 'string', maxLength: 100, example: 'F. Scott' },
            lastName:    { type: 'string', maxLength: 100, example: 'Fitzgerald' },
            biography:   { type: 'string', maxLength: 2000 },
            birthDate:   { type: 'string', format: 'date' },
            deathDate:   { type: 'string', format: 'date' },
            nationality: { type: 'string', maxLength: 50 },
            email:       { type: 'string', format: 'email' },
            website:     { type: 'string', format: 'uri' },
            isActive:    { type: 'boolean', default: true },
          },
        },

        // Genre schemas
        Genre: {
          type: 'object',
          properties: {
            id:          { $ref: '#/components/schemas/ObjectId' },
            name:        { type: 'string', example: 'Science Fiction' },
            slug:        { type: 'string', example: 'science-fiction' },
            description: { type: 'string' },
            parentGenre: { $ref: '#/components/schemas/ObjectId' },
            bookCount:   { type: 'integer', example: 42 },
            isActive:    { type: 'boolean' },
            createdAt:   { type: 'string', format: 'date-time' },
            updatedAt:   { type: 'string', format: 'date-time' },
          },
        },
        CreateGenreRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name:        { type: 'string', maxLength: 50, example: 'Science Fiction' },
            description: { type: 'string', maxLength: 500 },
            parentGenre: { $ref: '#/components/schemas/ObjectId' },
            isActive:    { type: 'boolean', default: true },
          },
        },

        // Publisher schemas
        Publisher: {
          type: 'object',
          properties: {
            id:           { $ref: '#/components/schemas/ObjectId' },
            name:         { type: 'string', example: 'Penguin Books' },
            slug:         { type: 'string', example: 'penguin-books' },
            description:  { type: 'string' },
            email:        { type: 'string', format: 'email' },
            website:      { type: 'string', format: 'uri' },
            phone:        { type: 'string' },
            foundedYear:  { type: 'integer', example: 1935 },
            logo:         { type: 'string' },
            editionCount: { type: 'integer', example: 120 },
            isActive:     { type: 'boolean' },
            address: {
              type: 'object',
              properties: {
                street:  { type: 'string' },
                city:    { type: 'string' },
                state:   { type: 'string' },
                country: { type: 'string' },
                zipCode: { type: 'string' },
              },
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CreatePublisherRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name:        { type: 'string', maxLength: 100, example: 'Penguin Books' },
            description: { type: 'string', maxLength: 1000 },
            email:       { type: 'string', format: 'email' },
            website:     { type: 'string', format: 'uri' },
            phone:       { type: 'string', maxLength: 20 },
            foundedYear: { type: 'integer' },
            logo:        { type: 'string' },
            isActive:    { type: 'boolean', default: true },
          },
        },
      },

      responses: {
        BadRequest: {
          description: 'Validation error',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
        NotFound: {
          description: 'Resource not found',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
        Conflict: {
          description: 'Duplicate value conflict',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
        InternalError: {
          description: 'Internal server error',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
      },
    },
  },
  // Scan all v1 route files for JSDoc @openapi annotations
  apis: [
    `${__dirname.replace(/\\/g, '/')}/../routes/v1/*.js`,
    `${__dirname.replace(/\\/g, '/')}/../controllers/*.js`,
  ],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
