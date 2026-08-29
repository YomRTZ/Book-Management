'use strict';

const mongoose         = require('mongoose');
const toJSONPlugin     = require('./plugins/Tojson.plugin');
const slugifyPlugin    = require('./plugins/Slugify.plugin');
const softDeletePlugin = require('./plugins/Softdelete.plugin');

const addressSchema = new mongoose.Schema({
  street:  { type: String, trim: true, maxlength: 100 },
  city:    { type: String, trim: true, maxlength: 50 },
  state:   { type: String, trim: true, maxlength: 50 },
  country: { type: String, trim: true, maxlength: 50 },
  zipCode: { type: String, trim: true, maxlength: 20 }
}, { _id: false });

const publisherSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Publisher name is required'],
    unique: true,
    trim: true,
    maxlength: [100, 'Publisher name cannot exceed 100 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: [100, 'Slug cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
    default: ''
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
  phone: {
    type: String,
    trim: true,
    maxlength: [20, 'Phone number cannot exceed 20 characters']
  },
  address: addressSchema,
  foundedYear: {
    type: Number,
    min: [1000, 'Year must be valid'],
    max: [new Date().getFullYear(), 'Year cannot be in the future']
  },
  logo: {
    type: String,
    default: 'default-publisher.png',
    trim: true
  },
  editionCount: {
    type: Number,
    default: 0,
    min: [0, 'Edition count cannot be negative']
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
publisherSchema.index({ 'address.country': 1 });
publisherSchema.index({ editionCount: -1 });
publisherSchema.index({ name: 'text', description: 'text' });
publisherSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $exists: true, $type: 'string' } } }
);

// plugins
publisherSchema.plugin(slugifyPlugin, { sourceField: 'name' });
publisherSchema.plugin(softDeletePlugin);
publisherSchema.plugin(toJSONPlugin);

// virtuals
publisherSchema.virtual('fullAddress').get(function () {
  if (!this.address) {return '';}
  return [this.address.street, this.address.city, this.address.state, this.address.zipCode, this.address.country]
    .filter(Boolean)
    .join(', ');
});
publisherSchema.virtual('editions', {
  ref: 'Edition',
  localField: '_id',
  foreignField: 'publisher'
});

// statics
publisherSchema.statics.search = function (query, limit = 20) {
  return this.find({ $text: { $search: query } })
    .sort({ score: { $meta: 'textScore' }, editionCount: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Publisher', publisherSchema);
