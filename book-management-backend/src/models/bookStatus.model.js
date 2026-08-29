'use strict';

const mongoose         = require('mongoose');
const toJSONPlugin     = require('./plugins/Tojson.plugin');
const slugifyPlugin    = require('./plugins/Slugify.plugin');
const softDeletePlugin = require('./plugins/Softdelete.plugin');

const bookStatusSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Status name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Status name cannot exceed 50 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: [50, 'Slug cannot exceed 50 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [200, 'Description cannot exceed 200 characters'],
    default: ''
  },
  color: {
    type: String,
    default: '#808080',
    trim: true,
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please provide a valid hex color code']
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  }
}, {
  timestamps: true
});

// plugins
bookStatusSchema.plugin(slugifyPlugin, { sourceField: 'name' });
bookStatusSchema.plugin(softDeletePlugin);
bookStatusSchema.plugin(toJSONPlugin);

// virtuals
bookStatusSchema.virtual('editions', {
  ref: 'Edition',
  localField: '_id',
  foreignField: 'status'
});

// statics
bookStatusSchema.statics.getActive = function () {
  return this.find({ isActive: true }).sort({ name: 1 });
};

module.exports = mongoose.model('BookStatus', bookStatusSchema);
