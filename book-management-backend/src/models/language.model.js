'use strict';

const mongoose         = require('mongoose');
const toJSONPlugin     = require('./plugins/Tojson.plugin');
const softDeletePlugin = require('./plugins/Softdelete.plugin');

const languageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Language name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Language name cannot exceed 50 characters']
  },
  code: {
    type: String,
    required: [true, 'Language code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    minlength: [2, 'Language code must be at least 2 characters'],
    maxlength: [3, 'Language code cannot exceed 3 characters']
  },
  nativeName: {
    type: String,
    trim: true,
    maxlength: [50, 'Native name cannot exceed 50 characters']
  },
  direction: {
    type: String,
    enum: ['ltr', 'rtl'],
    default: 'ltr'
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
languageSchema.index({ name: 'text', nativeName: 'text', code: 'text' });

// plugins
languageSchema.plugin(softDeletePlugin);
languageSchema.plugin(toJSONPlugin);

// virtuals
languageSchema.virtual('editions', {
  ref: 'Edition',
  localField: '_id',
  foreignField: 'language'
});

// statics
languageSchema.statics.getActive = function () {
  return this.find({ isActive: true }).sort({ name: 1 });
};

module.exports = mongoose.model('Language', languageSchema);
