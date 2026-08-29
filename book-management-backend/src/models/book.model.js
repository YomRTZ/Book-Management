'use strict';

const mongoose         = require('mongoose');
const toJSONPlugin     = require('./plugins/Tojson.plugin');
const slugifyPlugin    = require('./plugins/Slugify.plugin');
const softDeletePlugin = require('./plugins/Softdelete.plugin');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Book title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  subtitle: {
    type: String,
    trim: true,
    maxlength: [200, 'Subtitle cannot exceed 200 characters'],
    default: ''
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: [200, 'Slug cannot exceed 200 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Author',
    required: [true, 'Author reference is required'],
    index: true
  },
  genres: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Genre'
  }],
  description: {
    type: String,
    trim: true,
    maxlength: [5000, 'Description cannot exceed 5000 characters'],
    default: ''
  },
  shortDescription: {
    type: String,
    trim: true,
    maxlength: [500, 'Short description cannot exceed 500 characters'],
    default: ''
  },
  coverImage: {
    type: String,
    default: 'default-cover.jpg',
    trim: true
  },
  totalEditions: {
    type: Number,
    default: 0,
    min: [0, 'Total editions cannot be negative']
  },
  latestEdition: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Edition',
    default: null
  },
  averageRating: {
    type: Number,
    default: 0,
    min: [0, 'Average rating cannot be below 0'],
    max: [5, 'Average rating cannot exceed 5']
  },
  totalReviews: {
    type: Number,
    default: 0,
    min: [0, 'Total reviews cannot be negative']
  },
  viewCount: {
    type: Number,
    default: 0,
    min: [0, 'View count cannot be negative']
  },
  popularityScore: {
    type: Number,
    default: 0,
    min: [0, 'Popularity score cannot be negative'],
    max: [100, 'Popularity score cannot exceed 100']
  },

  isActive: {
    type: Boolean,
    default: true,
    index: true
  }
}, {
  timestamps: true
});

// indexes
bookSchema.index({ title: 'text', description: 'text' });
bookSchema.index({ author: 1, popularityScore: -1 });
bookSchema.index({ genres: 1, popularityScore: -1 });
bookSchema.index({ isActive: 1, createdAt: -1 });
bookSchema.index({ isActive: 1, popularityScore: -1 });

// plugins
bookSchema.plugin(slugifyPlugin, { sourceField: 'title' });
bookSchema.plugin(softDeletePlugin);
bookSchema.plugin(toJSONPlugin);

// middlewares
bookSchema.pre('save', function () {
  if (
    this.isNew ||
    this.isModified('averageRating') ||
    this.isModified('viewCount') ||
    this.isModified('totalEditions') ||
    this.isModified('totalReviews')
  ) {
    this.popularityScore = this.calculatePopularityScore();
  }
});
// post-save hook to increment Author.bookCount and Genre.bookCount when a new Book is created
bookSchema.post('save', async function (doc) {
  if (!doc.$locals.wasNew) {return;}
  const Author = mongoose.model('Author');
  const Genre = mongoose.model('Genre');
  await Author.updateOne({ _id: doc.author }, { $inc: { bookCount: 1 } });
  if (doc.genres?.length) {
    await Genre.updateMany({ _id: { $in: doc.genres } }, { $inc: { bookCount: 1 } });
  }
});
bookSchema.pre('save', function () {
  this.$locals.wasNew = this.isNew;
});
// post-deleteOne hook to decrement Author.bookCount and Genre.bookCount when a Book is deleted
bookSchema.post('deleteOne', { document: true, query: false }, async function (doc) {
  const Author = mongoose.model('Author');
  const Genre = mongoose.model('Genre');
  await Author.updateOne({ _id: doc.author }, { $inc: { bookCount: -1 } });
  if (doc.genres?.length) {
    await Genre.updateMany({ _id: { $in: doc.genres } }, { $inc: { bookCount: -1 } });
  }
});

// Method to calculate popularity score based on weighted factors
bookSchema.methods.calculatePopularityScore = function () {
  const ratingWeight = 0.4;
  const viewsWeight = 0.3;
  const editionsWeight = 0.2;
  const reviewWeight = 0.1;

  const ratingScore = (this.averageRating / 5) * 100;
  const viewsScore = Math.min((this.viewCount / 1000) * 100, 100);
  const editionsScore = Math.min((this.totalEditions / 10) * 100, 100);
  const reviewScore = Math.min((this.totalReviews / 100) * 100, 100);

  return Math.round(
    ratingScore * ratingWeight +
    viewsScore * viewsWeight +
    editionsScore * editionsWeight +
    reviewScore * reviewWeight
  );
};

// virtuals
bookSchema.virtual('editions', {
  ref: 'Edition',
  localField: '_id',
  foreignField: 'book'
});
bookSchema.virtual('currentEdition', {
  ref: 'Edition',
  localField: 'latestEdition',
  foreignField: '_id',
  justOne: true
});

// statics
bookSchema.statics.search = function (query, filters = {}) {
  const condition = {};
  if (query) {condition.$text = { $search: query };}
  if (filters.author) {condition.author = filters.author;}
  if (filters.genres?.length) {condition.genres = { $in: filters.genres };}
  if (filters.isActive !== undefined) {condition.isActive = filters.isActive;}

  let sort = { popularityScore: -1 };
  if (filters.sortBy) {
    const [field, order] = filters.sortBy.split(':');
    sort = { [field]: order === 'desc' ? -1 : 1 };
  }

  return this.find(condition)
    .populate('author', 'firstName lastName fullName')
    .populate('genres', 'name slug')
    .sort(sort)
    .limit(filters.limit || 20)
    .skip(filters.skip || 0);
};

bookSchema.statics.findPopular = function (limit = 10) {
  return this.find({ isActive: true })
    .sort({ popularityScore: -1, totalEditions: -1 })
    .limit(limit)
    .populate('author', 'fullName')
    .populate('genres', 'name');
};

bookSchema.statics.findNewReleases = function (limit = 10) {
  return this.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('author', 'fullName')
    .populate('genres', 'name');
};

module.exports = mongoose.model('Book', bookSchema);
