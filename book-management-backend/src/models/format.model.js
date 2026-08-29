'use strict';

const mongoose         = require('mongoose');
const toJSONPlugin     = require('./plugins/Tojson.plugin');
const slugifyPlugin    = require('./plugins/Slugify.plugin');
const softDeletePlugin = require('./plugins/Softdelete.plugin');

const formatSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Format name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Format name cannot exceed 50 characters']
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
  isDigital: {
    type: Boolean,
    default: false
  },
  isPhysical: {
    type: Boolean,
    default: true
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
formatSchema.plugin(slugifyPlugin, { sourceField: 'name' });
formatSchema.plugin(softDeletePlugin);
formatSchema.plugin(toJSONPlugin);

// virtuals
formatSchema.virtual('editions', {
  ref: 'Edition',
  localField: '_id',
  foreignField: 'format'
});

// statics
formatSchema.statics.getActive = function () {
  return this.find({ isActive: true }).sort({ name: 1 });
};
formatSchema.statics.getPhysical = function () {
  return this.find({ isActive: true, isPhysical: true }).sort({ name: 1 });
};
formatSchema.statics.getDigital = function () {
  return this.find({ isActive: true, isDigital: true }).sort({ name: 1 });
};

module.exports = mongoose.model('Format', formatSchema);
