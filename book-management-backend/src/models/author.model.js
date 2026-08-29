'use strict';

const mongoose         = require('mongoose');
const toJSONPlugin     = require('./plugins/Tojson.plugin');
const softDeletePlugin = require('./plugins/Softdelete.plugin');

const awardSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  year: { type: Number, min: 1000, max: new Date().getFullYear() },
  organization: { type: String, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 500 }
}, { _id: false });

const socialMediaSchema = new mongoose.Schema({
  twitter: { type: String, trim: true, maxlength: 50 },
  facebook: {
    type: String, trim: true,
    match: [/^https?:\/\/(www\.)?facebook\.com\/.+/, 'Please provide a valid Facebook URL']
  },
  instagram: { type: String, trim: true, maxlength: 50 },
  linkedin: {
    type: String, trim: true,
    match: [/^https?:\/\/(www\.)?linkedin\.com\/.+/, 'Please provide a valid LinkedIn URL']
  }
}, { _id: false });

const authorSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [100, 'First name cannot exceed 100 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [100, 'Last name cannot exceed 100 characters']
  },
  biography: {
    type: String,
    trim: true,
    maxlength: [2000, 'Biography cannot exceed 2000 characters'],
    default: ''
  },
  birthDate: {
    type: Date,
    validate: {
      validator: (v) => !v || v < new Date(),
      message: 'Birth date cannot be in the future'
    }
  },
  deathDate: {
    type: Date,
    validate: {
      validator: function (v) {
        return !this.birthDate || !v || v > this.birthDate;
      },
      message: 'Death date must be after birth date'
    }
  },
  nationality: {
    type: String,
    trim: true,
    maxlength: [50, 'Nationality cannot exceed 50 characters']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address']
  },
  website: {
    type: String,
    trim: true,
    match: [/^https?:\/\/[^\s$.?#].[^\s]*$/, 'Please provide a valid URL']
  },

  socialMedia: socialMediaSchema,
  awards: [awardSchema],

  photo: {
    type: String,
    default: 'default-author.jpg',
    trim: true
  },
  bookCount: {
    type: Number,
    default: 0,
    min: [0, 'Book count cannot be negative']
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
authorSchema.index({ firstName: 1, lastName: 1 });
authorSchema.index({ firstName: 'text', lastName: 'text', biography: 'text' });
authorSchema.index({ bookCount: -1 });
authorSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $exists: true, $type: 'string' } } }
);

// plugins
authorSchema.plugin(softDeletePlugin);
authorSchema.plugin(toJSONPlugin);

// virtuals
authorSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`.trim();
});
authorSchema.virtual('age').get(function () {
  if (!this.birthDate) {return null;}
  const end = this.deathDate || new Date();
  return end.getFullYear() - this.birthDate.getFullYear();
});
authorSchema.virtual('isDeceased').get(function () {
  return !!this.deathDate;
});
// virtuals for related books
authorSchema.virtual('books', {
  ref: 'Book',
  localField: '_id',
  foreignField: 'author'
});

// statics
authorSchema.statics.search = function (query, limit = 20) {
  return this.find({ $text: { $search: query } })
    .sort({ score: { $meta: 'textScore' }, bookCount: -1 })
    .limit(limit);
};

authorSchema.statics.findPopular = function (limit = 10) {
  return this.find({ isActive: true }).sort({ bookCount: -1 }).limit(limit);
};

module.exports = mongoose.model('Author', authorSchema);
