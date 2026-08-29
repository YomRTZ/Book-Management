'use strict';

const mongoose         = require('mongoose');
const toJSONPlugin     = require('./plugins/Tojson.plugin');
const softDeletePlugin = require('./plugins/Softdelete.plugin');

const currencySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Currency name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Currency name cannot exceed 50 characters']
  },
  code: {
    type: String,
    required: [true, 'Currency code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    minlength: [3, 'Currency code must be exactly 3 characters'],
    maxlength: [3, 'Currency code must be exactly 3 characters']
  },
  symbol: {
    type: String,
    required: [true, 'Currency symbol is required'],
    trim: true,
    maxlength: [10, 'Symbol cannot exceed 10 characters']
  },
  exchangeRate: {
    type: Number,
    default: 1,
    min: [0, 'Exchange rate cannot be negative']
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
currencySchema.plugin(softDeletePlugin);
currencySchema.plugin(toJSONPlugin);

// virtuals
currencySchema.virtual('editions', {
  ref: 'Edition',
  localField: '_id',
  foreignField: 'currency'
});

// statics
currencySchema.statics.getActive = function () {
  return this.find({ isActive: true }).sort({ name: 1 });
};
currencySchema.statics.getBaseCurrency = function () {
  return this.findOne({ exchangeRate: 1, isActive: true });
};

module.exports = mongoose.model('Currency', currencySchema);
