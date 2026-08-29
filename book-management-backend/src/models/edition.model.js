'use strict';

const mongoose         = require('mongoose');
const toJSONPlugin     = require('./plugins/Tojson.plugin');
const softDeletePlugin = require('./plugins/Softdelete.plugin');

const editionSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Book reference is required'],
    index: true
  },
  publisher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Publisher',
    required: [true, 'Publisher reference is required'],
    index: true
  },
  language: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Language',
    required: [true, 'Language reference is required'],
    index: true
  },
  format: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Format',
    required: [true, 'Format reference is required'],
    index: true
  },
  currency: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Currency',
    required: [true, 'Currency reference is required'],
    index: true
  },
  status: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BookStatus',
    required: [true, 'Status reference is required'],
    index: true
  },
  editionNumber: {
    type: Number,
    required: [true, 'Edition number is required'],
    min: [1, 'Edition number must be at least 1']
  },
  editionType: {
    type: String,
    enum: [
      'First Edition', 'Second Edition', 'Third Edition', 'Revised Edition',
      'Expanded Edition', 'Special Edition', 'Limited Edition',
      "Collector's Edition", 'Anniversary Edition', 'International Edition'
    ],
    default: 'First Edition'
  },
  editionName: {
    type: String,
    trim: true,
    maxlength: [100, 'Edition name cannot exceed 100 characters']
  },
  isbn10: {
    type: String,
    unique: true,
    sparse: true,
    validate: { validator: (v) => !v || /^\d{10}$/.test(v), message: 'ISBN-10 must be exactly 10 digits' }
  },
  isbn13: {
    type: String,
    unique: true,
    sparse: true,
    validate: { validator: (v) => !v || /^\d{13}$/.test(v), message: 'ISBN-13 must be exactly 13 digits' }
  },
  asin: {
    type: String,
    unique: true,
    sparse: true
  },
  title: { type: String, trim: true, maxlength: [200, 'Title cannot exceed 200 characters'] },
  subtitle: { type: String, trim: true, maxlength: [200, 'Subtitle cannot exceed 200 characters'] },
  description: { type: String, trim: true, maxlength: [5000, 'Description cannot exceed 5000 characters'], default: '' },
  shortDescription: { type: String, trim: true, maxlength: [500, 'Short description cannot exceed 500 characters'], default: '' },
  pages: {
    type: Number,
    required: [true, 'Page count is required'],
    min: [1, 'Page count must be at least 1'],
    max: [10000, 'Page count cannot exceed 10000']
  },
  dimensions: {
    height: { type: Number, min: [0, 'Height cannot be negative'] },
    width: { type: Number, min: [0, 'Width cannot be negative'] },
    thickness: { type: Number, min: [0, 'Thickness cannot be negative'] },
    unit: { type: String, enum: ['cm', 'in'], default: 'cm' }
  },
  weight: { type: Number, min: [0, 'Weight cannot be negative'] },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  originalPrice: { type: Number, min: [0, 'Original price cannot be negative'] },
  stock: { type: Number, default: 0, min: [0, 'Stock cannot be negative'] },
  reservedStock: { type: Number, default: 0, min: [0, 'Reserved stock cannot be negative'] },
  publicationDate: { type: Date, required: [true, 'Publication date is required'] },
  releaseDate: { type: Date },
  isReprint: { type: Boolean, default: false },
  reprintDate: {
    type: Date,
    validate: {
      validator: function (value) {
        if (!this.isReprint) {return true;}
        return value && value >= this.publicationDate;
      },
      message: 'Reprint date must be after publication date'
    }
  },

  // sales and popularity metrics
  salesCount: { type: Number, default: 0, min: [0, 'Sales count cannot be negative'] },
  isBestSeller: { type: Boolean, default: false, index: true },
  bestSellerRank: { type: Number, min: [1, 'Best seller rank must be at least 1'] },

  // additional features and special editions
  specialFeatures: [{
    type: String,
    enum: [
      'Signed Copy', 'Limited Edition', 'Numbered Copy', 'Illustrated', 'Annotated',
      'Special Foreword', 'Bonus Content', 'Exclusive Introduction',
      'Author Commentary', 'Deleted Scenes'
    ]
  }],
  isSigned: { type: Boolean, default: false },
  isNumbered: { type: Boolean, default: false },
  totalCopiesInRun: { type: Number, min: [1, 'Total copies in run must be at least 1'] },
  copyNumberRange: {
    start: { type: Number, min: [1, 'Start copy number must be at least 1'] },
    end: {
      type: Number,
      min: [1, 'End copy number must be at least 1'],
      validate: {
        validator: function (value) {
          if (!this.copyNumberRange?.start) {return true;}
          return value >= this.copyNumberRange.start;
        },
        message: 'End copy number must be greater than start'
      }
    }
  },

  // additional media and resources
  coverImage: { type: String, trim: true },
  coverImages: [{ type: String, trim: true }],

  // ratings
  averageRating: { type: Number, default: 0, min: [0, 'Average rating cannot be below 0'], max: [5, 'Average rating cannot exceed 5'] },
  totalReviews: { type: Number, default: 0, min: [0, 'Total reviews cannot be negative'] },

  // status and availability
  isActive: { type: Boolean, default: true, index: true },
  isPublished: { type: Boolean, default: false, index: true },
  publishedAt: { type: Date }
}, {
  timestamps: true
});

// indexes
editionSchema.index({ book: 1, editionNumber: 1 }, { unique: true });
editionSchema.index({ format: 1, language: 1, price: 1 });
editionSchema.index({ publisher: 1, publicationDate: -1 });
editionSchema.index({ isBestSeller: 1, salesCount: -1 });
editionSchema.index({ status: 1, isPublished: 1, stock: 1 });

// plugins
editionSchema.plugin(softDeletePlugin);
editionSchema.plugin(toJSONPlugin);

// middleware
editionSchema.pre('save', function () {
  // Capture change flags BEFORE save clears them, pass via $locals to post hook
  this.$locals.wasNew = this.isNew;
  this.$locals.statsRelevantChange =
    this.isNew ||
    this.isModified('isActive') ||
    this.isModified('isPublished') ||
    this.isModified('averageRating') ||
    this.isModified('totalReviews') ||
    this.isModified('editionNumber');
});

editionSchema.pre('save', async function () {
  if (!this.title && this.book) {
    const Book = mongoose.model('Book');
    const book = await Book.findById(this.book).select('title coverImage');
    if (book) {
      this.title = book.title;
      if (!this.coverImage) {this.coverImage = book.coverImage;}
    }
  }

  if (!this.editionName) {
    this.editionName = `Edition ${this.editionNumber}`;
  }

  if (this.publicationDate && this.publicationDate <= new Date() && !this.isPublished) {
    this.isPublished = true;
    this.publishedAt = this.publishedAt || new Date();
  }
});

// post-save hook to update Publisher.editionCount and recalculate Book stats
editionSchema.post('save', async function (doc) {
  // Use $locals flags captured in pre('save') — isModified() is unreliable here
  if (doc.$locals.statsRelevantChange) {
    await doc.constructor.recalculateBookStats(doc.book);
  }

  // If this was a new edition, increment the Publisher's editionCount
  if (doc.$locals.wasNew) {
    const Publisher = mongoose.model('Publisher');
    await Publisher.updateOne({ _id: doc.publisher }, { $inc: { editionCount: 1 } });
  }
});

// post-deleteOne hook to update Publisher.editionCount and recalculate Book stats
editionSchema.post('deleteOne', { document: true, query: false }, async function (doc) {
  const Publisher = mongoose.model('Publisher');
  await Publisher.updateOne({ _id: doc.publisher }, { $inc: { editionCount: -1 } });
  await doc.constructor.recalculateBookStats(doc.book);
});

// virtuals
editionSchema.virtual('isAvailable').get(function () {
  return this.stock > 0 && this.isActive && this.isPublished;
});
editionSchema.virtual('availableStock').get(function () {
  return Math.max(this.stock - this.reservedStock, 0);
});
editionSchema.virtual('stockStatus').get(function () {
  if (this.stock === 0) {return 'Out of Stock';}
  if (this.stock < 5) {return 'Low Stock';}
  return 'In Stock';
});
editionSchema.virtual('displayName').get(function () {
  const editionStr = this.editionType || `Edition ${this.editionNumber}`;
  return `${this.title || 'Untitled'} (${editionStr})`;
});

// statics
editionSchema.statics.findByISBN = function (isbn) {
  return this.findOne({ $or: [{ isbn10: isbn }, { isbn13: isbn }, { asin: isbn }] })
    .populate('book', 'title slug')
    .populate('publisher', 'name')
    .populate('language', 'name code')
    .populate('format', 'name slug')
    .populate('currency', 'code symbol')
    .populate('status', 'name color');
};

editionSchema.statics.findAvailable = function (bookId) {
  return this.find({ book: bookId, isPublished: true, stock: { $gt: 0 } })
    .populate('format', 'name slug')
    .populate('language', 'name code')
    .populate('currency', 'code symbol')
    .sort({ price: 1 });
};

editionSchema.statics.findCheapest = function (bookId) {
  return this.findOne({ book: bookId, isPublished: true, stock: { $gt: 0 } })
    .populate('currency', 'code symbol')
    .sort({ price: 1 });
};

editionSchema.statics.getPriceRange = function (bookId) {
  return this.aggregate([
    { $match: { book: new mongoose.Types.ObjectId(bookId), isPublished: true } }, // `new` is required in modern mongoose
    {
      $group: {
        _id: '$book',
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' },
        avgPrice: { $avg: '$price' },
        totalEditions: { $sum: 1 },
        availableEditions: { $sum: { $cond: [{ $gt: ['$stock', 0] }, 1, 0] } }
      }
    }
  ]);
};

// Recalculate and update the Book's totalEditions, latestEdition, averageRating, and totalReviews
editionSchema.statics.recalculateBookStats = async function (bookId) {
  const Book = mongoose.model('Book');

  const [stats] = await this.aggregate([
    { $match: { book: bookId, isActive: true, isPublished: true } },
    {
      $group: {
        _id: '$book',
        totalEditions: { $sum: 1 },
        avgRating: { $avg: '$averageRating' },
        totalReviews: { $sum: '$totalReviews' }
      }
    }
  ]);

  const latestEdition = await this.findOne({ book: bookId, isActive: true, isPublished: true })
    .sort({ editionNumber: -1 });

  await Book.findByIdAndUpdate(bookId, {
    totalEditions: stats?.totalEditions || 0,
    latestEdition: latestEdition?._id || null,
    averageRating: stats?.avgRating || 0,
    totalReviews: stats?.totalReviews || 0
  });
};

module.exports = mongoose.model('Edition', editionSchema);
