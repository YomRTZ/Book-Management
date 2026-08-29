# Book Management API

A REST API for managing books, authors, genres, publishers, editions, and related lookup tables. Built with **Express 5**, **Mongoose 9**, and **Zod v4**.

---

## Table of Contents

1. [Tech Stack](#1-tech-stack)
2. [Prerequisites](#2-prerequisites)
3. [Installation](#3-installation)
4. [Environment Setup](#4-environment-setup)
5. [Running the Server](#5-running-the-server)
6. [Docker — Local Development](#6-docker--local-development)
7. [API Documentation — Swagger UI](#7-api-documentation--swagger-ui)
8. [Running the Tests](#8-running-the-tests)
9. [Postman Collection](#9-postman-collection)
10. [Project Structure](#10-project-structure)
11. [API Endpoints](#11-api-endpoints)
12. [Request & Response Shape](#12-request--response-shape)
13. [Error Codes](#13-error-codes)
14. [Dependency Notes](#14-dependency-notes)

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 24.x |
| Framework | Express 5 |
| Database | MongoDB + Mongoose 9 |
| Validation | Zod v4 |
| Logging | Pino + pino-http |
| API Docs | Swagger UI (swagger-jsdoc + swagger-ui-express) |
| Testing | Jest + Supertest + MongoMemoryServer |
| Linting | ESLint 10 + eslint-plugin-n |
| Formatting | Prettier |

---

## 2. Prerequisites

| Tool | Required Version | Check |
|---|---|---|
| Node.js | >= 20.x | `node -v` |
| npm | >= 10.x | `npm -v` |
| MongoDB | 6.x local **or** any Atlas cluster | `mongod --version` |

If you use **nvm**, the project includes a `.nvmrc` file — just run `nvm use` in the project folder and it will switch to the exact tested version automatically.

> You can use [MongoDB Atlas free tier](https://www.mongodb.com/cloud/atlas) instead of a local MongoDB installation — just update `MONGODB_URI` in your `.env`.

---

## 3. Installation

```bash
# 1. Navigate into the project folder
cd "Book Management/book-management-backend"

# 2. Install all dependencies
npm install
```

All dependency versions are **exact-pinned** in `package.json` — no `^` ranges — so every `npm install` produces the same `node_modules` regardless of when it runs.

---

## 4. Environment Setup

```bash
# Copy the example file
cp .env.example .env
```

Open `.env` and set your values. The only required variable is `MONGODB_URI` — everything else has a working default.

```env
NODE_ENV=development
PORT=5000

# Required — your MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/book-management

# Atlas example:
# MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/book-management

# CORS — comma-separated allowed origins (leave blank to allow all in development)
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Rate limiting — 100 requests per 15 minutes
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# Pagination defaults
DEFAULT_PAGE_SIZE=10
MAX_PAGE_SIZE=100

# Logging level: trace | debug | info | warn | error
LOG_LEVEL=info

# File uploads
UPLOAD_DIR=uploads
MAX_FILE_SIZE_MB=5
```

> The server will throw on startup if `MONGODB_URI` is missing (except during tests, which use an in-memory database automatically).

---

## 5. Running the Server

```bash
# Development — auto-restarts on file save
npm run dev

# Production
npm start
```

When the server starts successfully you will see:

```
MongoDB connected: localhost
Server running on port 5000 [development]
```

**Verify it is running:**

```bash
curl http://localhost:5000/health
# {"success":true,"message":"OK","env":"development"}
```

---

## 6. Docker — Local Development

The fastest way to run the full stack (API + MongoDB) locally with zero manual setup.

**Requirements:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

```bash
# Start both services in the background
docker compose up -d

# Follow logs
docker compose logs -f api

# Stop everything
docker compose down
```

The API will be available at `http://localhost:5000`. MongoDB data is persisted in a named Docker volume (`mongo_data`) so it survives container restarts.

> The `MONGODB_URI` inside the container is automatically pointed at the `mongo` service — you do **not** need to change anything in `.env` for Docker local dev.

### Useful commands

```bash
# Rebuild the image after a dependency change
docker compose up -d --build

# Open a shell inside the running api container
docker compose exec api sh

# Remove containers, network, AND the mongo volume (full reset)
docker compose down -v
```

---

## 7. API Documentation — Swagger UI

Swagger UI is available in development mode at:

```
http://localhost:5000/api-docs
```

Start the server with `npm run dev`, then open that URL in your browser. You will see the full interactive API explorer with all endpoints, request schemas, and response examples.

The raw OpenAPI JSON spec is also available at:

```
http://localhost:5000/api-docs.json
```

> Swagger UI is disabled in production (`NODE_ENV=production`).

---

## 8. Running the Tests

The test suite uses **Jest** + **Supertest** + **MongoMemoryServer**. No real MongoDB or `.env` file is needed — tests run entirely in memory.

```bash
# Run all tests once
npm test

# Run unit tests only (fast — ~12 seconds, no HTTP)
npm run test:unit

# Run integration tests only (HTTP-level — ~70 seconds)
npm run test:integration

# Watch mode — re-runs on every file save
npm run test:watch
```

### Expected output

```
Test Suites: 18 passed, 18 total
Tests:       96 passed, 96 total
Time:        ~70s
```

### What is tested

**Unit tests** (`tests/unit/`) — pure logic, no HTTP:

| File | What it covers |
|---|---|
| `book.service.create.test.js` | createBook — payloads, slug generation, genre/author validation |
| `book.service.list.test.js` | listBooks — pagination, filters |
| `book.service.get.test.js` | getBookById, getBookBySlug |
| `book.service.update.test.js` | updateBook — field updates, slug regeneration |
| `book.service.delete.test.js` | deleteBook (soft), hardDeleteBook |
| `book.service.viewcount.test.js` | incrementViewCount |
| `book-query.filter.test.js` | buildBookFilter — all filter combinations |
| `book-query.sort.test.js` | buildBookSort — sortBy parsing |
| `pagination.test.js` | parsePagination, buildMeta |
| `plugin.tojson.test.js` | toJSON plugin — id, __v, virtuals |
| `plugin.slugify.test.js` | slugify plugin — generation, regeneration |
| `plugin.softdelete.test.js` | softDelete, restore, find filter |

**Integration tests** (`tests/integration/`) — full HTTP stack:

| File | What it covers |
|---|---|
| `book.create.test.js` | POST /api/v1/books — 8 tests |
| `book.list.test.js` | GET /api/v1/books — pagination, filters, sort — 8 tests |
| `book.get.test.js` | GET /api/v1/books/:id and /slug/:slug — 6 tests |
| `book.update.test.js` | PATCH /api/v1/books/:id — 6 tests |
| `book.delete.test.js` | DELETE soft + hard — 5 tests |
| `book.errors.test.js` | Unknown routes, bad Content-Type — 2 tests |

---

## 9. Postman Collection

Import the collection into Postman:

```
postman/books-api.postman_collection.json
```

**How to import:** Open Postman → **Import** → drag the file in.

### Base URL

The collection uses a `baseUrl` variable already set to `http://localhost:5000/api/v1`. To change it: open the collection → **Variables** tab → update the **Current Value** of `baseUrl`. No separate Postman Environment is needed.

### Auto-save IDs

Every **Create** request has a test script that automatically saves the returned `id` into the matching collection variable. Once you run a Create request, all subsequent requests that reference that variable work immediately — no manual copy-pasting.

| Create request | Saves to |
|---|---|
| Create Author | `{{authorId}}` |
| Create Genre | `{{genreId}}` |
| Create Publisher | `{{publisherId}}` |
| Create Language | `{{languageId}}` |
| Create Format | `{{formatId}}` |
| Create Currency | `{{currencyId}}` |
| Create Book Status | `{{statusId}}` |
| Create Book | `{{bookId}}` |
| Create Edition | `{{editionId}}` |

### Recommended run order

Run the Create requests in this order so all foreign-key variables are populated before they are referenced:

1. Create Author
2. Create Genre
3. Create Publisher
4. Create Language
5. Create Format
6. Create Currency
7. Create Book Status
8. Create Book ← uses `{{authorId}}` + `{{genreId}}`
9. Create Edition ← uses all of the above

After these nine, every other request — Get, Update, Delete, Upload — is ready to run without any extra configuration.

---

## 10. Project Structure

```
book-management-backend/
├── index.js                      # Entry point — DB connect, server listen, graceful shutdown
├── .env                          # Your local config (not committed to git)
├── .env.example                  # Template — copy to .env and fill in values
├── .nvmrc                        # Pinned Node.js version for nvm users
├── package.json                  # Exact-pinned dependencies + npm scripts
│
├── src/
│   ├── app.js                    # Express app — all middleware and routes wired together
│   │
│   ├── config/
│   │   ├── database.js           # Mongoose connection + index creation
│   │   ├── environment.js        # Parsed and validated environment variables
│   │   └── swagger.js            # OpenAPI spec definition (components, schemas, tags)
│   │
│   ├── controllers/              # Thin HTTP handlers — call service, return ApiResponse
│   │   ├── book.controller.js
│   │   ├── author.controller.js
│   │   ├── genre.controller.js
│   │   ├── publisher.controller.js
│   │   ├── edition.controller.js
│   │   ├── language.controller.js
│   │   ├── format.controller.js
│   │   ├── currency.controller.js
│   │   ├── bookStatus.controller.js
│   │   └── upload.controller.js
│   │
│   ├── middlewares/
│   │   ├── error.middleware.js        # Global error handler
│   │   ├── not-found.middleware.js    # 404 catch-all
│   │   ├── validation.middleware.js   # Zod schema validation wrapper
│   │   ├── sanitize.middleware.js     # Strips HTML from req.body strings
│   │   ├── upload.middleware.js       # Multer config for image uploads
│   │   └── request-id.middleware.js  # Attaches X-Request-Id to every request
│   │
│   ├── models/
│   │   ├── book.model.js
│   │   ├── author.model.js
│   │   ├── edition.model.js
│   │   ├── genre.model.js
│   │   ├── publisher.model.js
│   │   ├── language.model.js
│   │   ├── format.model.js
│   │   ├── currency.model.js
│   │   ├── bookStatus.model.js
│   │   └── plugins/
│   │       ├── Slugify.plugin.js      # Auto-generates slug from source field
│   │       ├── Softdelete.plugin.js   # Adds isDeleted flag + pre-find filter
│   │       └── Tojson.plugin.js       # Renames _id → id, removes __v, includes virtuals
│   │
│   ├── routes/v1/                # Route definitions with @openapi annotations for Swagger
│   │   ├── book.route.js
│   │   ├── author.route.js
│   │   ├── genre.route.js
│   │   ├── publisher.route.js
│   │   ├── edition.route.js
│   │   ├── language.route.js
│   │   ├── format.route.js
│   │   ├── currency.route.js
│   │   ├── bookStatus.route.js
│   │   └── upload.route.js
│   │
│   ├── services/                 # Business logic and database queries
│   │   ├── book.service.js
│   │   ├── author.service.js
│   │   ├── genre.service.js
│   │   ├── publisher.service.js
│   │   ├── edition.service.js
│   │   ├── language.service.js
│   │   ├── format.service.js
│   │   ├── currency.service.js
│   │   ├── bookStatus.service.js
│   │   └── upload.service.js
│   │
│   ├── utils/
│   │   ├── ApiError.js           # Typed error class (statusCode, message, errors)
│   │   ├── ApiResponse.js        # Uniform JSON response builder
│   │   ├── logger.js             # Pino logger instance
│   │   ├── pagination.js         # parsePagination + buildMeta
│   │   ├── query-builder.js      # buildSortFromQuery + buildBaseFilter
│   │   └── book-query.js         # Book-specific filter/sort + BOOK_LIST_PROJECTION
│   │
│   └── validators/               # Zod schemas — one file per resource
│       ├── common.js             # Shared schemas: objectId, pageSchema, buildSortBySchema
│       ├── book.validator.js
│       ├── author.validator.js
│       ├── genre.validator.js
│       ├── publisher.validator.js
│       ├── edition.validator.js
│       ├── language.validator.js
│       ├── format.validator.js
│       ├── currency.validator.js
│       └── bookStatus.validator.js
│
├── tests/
│   ├── helpers/
│   │   ├── db.js                 # MongoMemoryServer connect / clear / disconnect
│   │   └── fixtures.js           # Factory helpers — createAuthor, createGenre, bookPayload
│   ├── unit/                     # 12 test files — pure logic, in-memory DB
│   └── integration/              # 6 test files — full HTTP stack via supertest
│
└── postman/
    └── books-api.postman_collection.json   # Import into Postman
```

---

## 11. API Endpoints

Base URL: `http://localhost:5000/api/v1`

### Books

| Method | Path | Description |
|---|---|---|
| `POST` | `/books` | Create a book |
| `GET` | `/books` | List books (search, filter, sort, paginate) |
| `GET` | `/books/:id` | Get book by ID |
| `GET` | `/books/slug/:slug` | Get book by slug |
| `PATCH` | `/books/:id` | Partial update |
| `DELETE` | `/books/:id` | Soft delete |
| `DELETE` | `/books/:id/permanent` | Hard delete |

### Authors

| Method | Path | Description |
|---|---|---|
| `POST` | `/authors` | Create an author |
| `GET` | `/authors` | List authors |
| `GET` | `/authors/:id` | Get author by ID |
| `GET` | `/authors/popular` | Get top authors by book count |
| `PATCH` | `/authors/:id` | Partial update |
| `DELETE` | `/authors/:id` | Soft delete |
| `DELETE` | `/authors/:id/permanent` | Hard delete |

### Genres

| Method | Path | Description |
|---|---|---|
| `POST` | `/genres` | Create a genre |
| `GET` | `/genres` | List genres |
| `GET` | `/genres/:id` | Get genre by ID |
| `GET` | `/genres/slug/:slug` | Get genre by slug |
| `GET` | `/genres/tree` | Full hierarchy tree (nested) |
| `GET` | `/genres/popular` | Most-used genres |
| `PATCH` | `/genres/:id` | Partial update |
| `DELETE` | `/genres/:id` | Soft delete |
| `DELETE` | `/genres/:id/permanent` | Hard delete |

### Publishers

| Method | Path | Description |
|---|---|---|
| `POST` | `/publishers` | Create a publisher |
| `GET` | `/publishers` | List publishers |
| `GET` | `/publishers/:id` | Get publisher by ID |
| `GET` | `/publishers/slug/:slug` | Get publisher by slug |
| `PATCH` | `/publishers/:id` | Partial update |
| `DELETE` | `/publishers/:id` | Soft delete |
| `DELETE` | `/publishers/:id/permanent` | Hard delete |

### Editions

| Method | Path | Description |
|---|---|---|
| `POST` | `/editions` | Create an edition |
| `GET` | `/editions` | List editions (filter by book, publisher, format, price range, etc.) |
| `GET` | `/editions/:id` | Get edition by ID |
| `GET` | `/editions/isbn/:isbn` | Get edition by ISBN-10, ISBN-13, or ASIN |
| `GET` | `/editions/book/:id/available` | Get in-stock editions for a book |
| `GET` | `/editions/book/:id/price-range` | Get min/max/avg price for a book |
| `PATCH` | `/editions/:id` | Partial update |
| `DELETE` | `/editions/:id` | Soft delete |
| `DELETE` | `/editions/:id/permanent` | Hard delete |

### Lookup Tables

Each of the following resources follows the same pattern. `active` returns all active records without pagination (suitable for dropdowns).

| Method | Path | Description |
|---|---|---|
| `POST` | `/languages` | Create |
| `GET` | `/languages` | List (paginated) |
| `GET` | `/languages/active` | All active (no pagination) |
| `GET` | `/languages/:id` | Get by ID |
| `PATCH` | `/languages/:id` | Update |
| `DELETE` | `/languages/:id` | Soft delete |
| `DELETE` | `/languages/:id/permanent` | Hard delete |

Same pattern applies to `/formats`, `/currencies`, and `/book-statuses`. Currencies also have `/currencies/base` and `/currencies/code/:code`.

### Uploads

| Method | Path | Description |
|---|---|---|
| `PATCH` | `/uploads/books/:id/cover` | Upload or replace book cover image |
| `PATCH` | `/uploads/authors/:id/photo` | Upload or replace author photo |
| `PATCH` | `/uploads/publishers/:id/logo` | Upload or replace publisher logo |
| `PATCH` | `/uploads/editions/:id/cover` | Upload or replace edition cover image |

Upload requests use `multipart/form-data`. Accepted formats: JPEG, PNG, WebP. Max size: 5 MB (configurable via `MAX_FILE_SIZE_MB`).

### Health

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Server health check (no `/api/v1` prefix) |

---

## 12. Request & Response Shape

### Uniform response envelope

Every endpoint returns the same JSON structure:

**Success (single item):**
```json
{
  "success": true,
  "message": "Book retrieved successfully",
  "data": { "id": "...", "title": "..." }
}
```

**Success (list):**
```json
{
  "success": true,
  "message": "Books retrieved successfully",
  "data": [ { "id": "...", "title": "..." } ],
  "meta": {
    "totalDocs": 42,
    "totalPages": 5,
    "currentPage": 1,
    "limit": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "title", "message": "Title is required" }
  ]
}
```

### Request lifecycle

```
Incoming request
  → helmet (security headers)
  → cors
  → requestId (X-Request-Id header)
  → pino-http (structured request log)
  → compression
  → express.json (body parse, 10kb limit)
  → sanitizeMiddleware (strips HTML tags from all req.body strings)
  → rate limiter (/api/* routes only)
  → route match
  → validate() middleware (Zod schema)
      → 400 if schema fails
  → controller → service
      → 404 / 409 / 400 on business rule violations
  → ApiResponse.success / .created

Unhandled error → error.middleware → ApiResponse.error
Unknown route   → not-found.middleware → 404
```

### Soft delete vs hard delete

- **Soft delete** (`DELETE /:id`) — sets `isDeleted: true`. Document stays in the database but is hidden from all normal queries via a Mongoose `pre(/^find/)` hook. Can be restored.
- **Hard delete** (`DELETE /:id/permanent`) — permanently removes the document with `deleteOne()`. Irreversible.

### Slug auto-generation

Every resource with a `slug` field has the slugify plugin applied. The slug is generated from the source field (usually `name` or `title`) on create, and regenerated automatically if the source field changes on update.

```
"The Great Gatsby"  →  "the-great-gatsby"
"Science Fiction!"  →  "science-fiction"
"  --Hello World--" →  "hello-world"
```

---

## 13. Error Codes

| HTTP Status | Meaning |
|---|---|
| `200` | OK |
| `201` | Created |
| `400` | Bad Request — validation failed or invalid input |
| `404` | Not Found — resource does not exist |
| `409` | Conflict — duplicate value (unique field violation) |
| `429` | Too Many Requests — rate limit exceeded |
| `500` | Internal Server Error |

---

## 14. Dependency Notes

### htmlparser2 ESM override

`sanitize-html@2.x` depends on `htmlparser2`. As of `htmlparser2@12`, the package ships as ESM-only which Jest's CommonJS runner cannot load. This project pins `htmlparser2` to `9.1.0` (last CJS version) via npm's `overrides` field in `package.json`:

```json
"overrides": {
  "htmlparser2": "9.1.0"
}
```

If you upgrade `sanitize-html` in the future, verify the transitive `htmlparser2` version is still CJS-compatible, or the test suite will fail to run.

### Exact dependency pinning

All `dependencies` and `devDependencies` use exact version strings — no `^` or `~`. This means `npm install` always produces the same `node_modules` as when the project was last tested. To upgrade a dependency:

```bash
npm install <package>@latest
# run tests to verify nothing broke
# commit updated package.json and package-lock.json together
```
