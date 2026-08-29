'use strict';

const Book = require('../models/book.model');
const Author = require('../models/author.model');
const Genre = require('../models/genre.model');
const ApiError = require('../utils/ApiError');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { buildBookFilter, buildBookSort, BOOK_LIST_PROJECTION } = require('../utils/book-query');

const BOOK_POPULATE = [
  { path: 'author', select: 'firstName lastName fullName photo nationality' },
  { path: 'genres', select: 'name slug description' },
  { path: 'latestEdition', select: 'editionNumber editionType price coverImage isPublished' },
];

async function assertAuthorExists(authorId) {
  const exists = await Author.exists({ _id: authorId, isDeleted: { $ne: true } });
  if (!exists) {throw ApiError.notFound(`Author with id "${authorId}" not found`);}
}

async function assertGenresExist(genreIds) {
  if (!genreIds?.length) {return;}
  const found = await Genre.countDocuments({ _id: { $in: genreIds }, isDeleted: { $ne: true } });
  if (found !== genreIds.length) {
    throw ApiError.badRequest('One or more genre IDs are invalid');
  }
}

async function createBook(payload) {
  await assertAuthorExists(payload.author);
  await assertGenresExist(payload.genres);

  const book = await Book.create(payload);
  const populated = await Book.findById(book._id).populate(BOOK_POPULATE);
  return populated.toJSON();
}

async function listBooks(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildBookFilter(query);
  const sort = buildBookSort(query);

  const [totalDocs, docs] = await Promise.all([
    Book.countDocuments(filter),
    Book.find(filter, BOOK_LIST_PROJECTION).populate(BOOK_POPULATE).sort(sort).skip(skip).limit(limit),
  ]);

  return { books: docs.map((d) => d.toJSON()), meta: buildMeta(totalDocs, page, limit) };
}

async function getBookById(id) {
  const book = await Book.findById(id).populate(BOOK_POPULATE);
  if (!book) {throw ApiError.notFound(`Book with id "${id}" not found`);}
  return book.toJSON();
}

async function getBookBySlug(slug) {
  const book = await Book.findOne({ slug }).populate(BOOK_POPULATE);
  if (!book) {throw ApiError.notFound(`Book with slug "${slug}" not found`);}
  return book.toJSON();
}

async function updateBook(id, payload) {
  if (payload.author) {await assertAuthorExists(payload.author);}
  if (payload.genres) {await assertGenresExist(payload.genres);}
  if (payload.title) {payload.slug = undefined;}

  const book = await Book.findById(id);
  if (!book) {throw ApiError.notFound(`Book with id "${id}" not found`);}

  Object.assign(book, payload);
  await book.save();

  const updated = await Book.findById(book._id).populate(BOOK_POPULATE);
  return updated.toJSON();
}

async function deleteBook(id) {
  const book = await Book.findById(id);
  if (!book) {throw ApiError.notFound(`Book with id "${id}" not found`);}
  await book.softDelete();
}

async function hardDeleteBook(id) {
  const book = await Book.findById(id);
  if (!book) {throw ApiError.notFound(`Book with id "${id}" not found`);}
  await book.deleteOne();
}

async function incrementViewCount(id) {
  const result = await Book.findByIdAndUpdate(
    id,
    [
      {
        $set: {
          viewCount: { $add: ['$viewCount', 1] },
          popularityScore: {
            $min: [
              100,
              {
                $round: [
                  {
                    $add: [
                      { $multiply: [{ $divide: ['$averageRating', 5] }, 40] },
                      {
                        $multiply: [
                          {
                            $min: [
                              { $multiply: [{ $divide: [{ $add: ['$viewCount', 1] }, 1000] }, 100] },
                              100,
                            ],
                          },
                          30,
                        ],
                      },
                      {
                        $multiply: [
                          { $min: [{ $multiply: [{ $divide: ['$totalEditions', 10] }, 100] }, 100] },
                          20,
                        ],
                      },
                      {
                        $multiply: [
                          { $min: [{ $multiply: [{ $divide: ['$totalReviews', 100] }, 100] }, 100] },
                          10,
                        ],
                      },
                    ],
                  },
                  0,
                ],
              },
            ],
          },
        },
      },
    ],
    { new: false, updatePipeline: true }
  );
  if (!result) {throw ApiError.notFound(`Book with id "${id}" not found`);}
}

module.exports = {
  createBook,
  listBooks,
  getBookById,
  getBookBySlug,
  updateBook,
  deleteBook,
  hardDeleteBook,
  incrementViewCount,
};
