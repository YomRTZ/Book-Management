'use strict';

'use strict';

const mongoose      = require('mongoose');
const toJSONPlugin  = require('./plugins/Tojson.plugin');
const slugifyPlugin = require('./plugins/Slugify.plugin');

const genreSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Genre name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Genre name cannot exceed 50 characters']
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
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  parentGenre: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Genre',
    default: null,
    index: true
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
genreSchema.index({ bookCount: -1 });
genreSchema.index({ name: 'text', description: 'text' });

// plugins
genreSchema.plugin(slugifyPlugin, { sourceField: 'name' });
genreSchema.plugin(toJSONPlugin);

// Prevent a genre from being its own parent
genreSchema.pre('validate', function () {
  if (this.parentGenre && this.parentGenre.equals(this._id)) {
    throw new Error('A genre cannot be its own parent');
  }
});

// virtuals
genreSchema.virtual('isChild').get(function () {
  return this.parentGenre !== null && this.parentGenre !== undefined;
});
genreSchema.virtual('isParent').get(function () {
  return !this.isChild;
});
genreSchema.virtual('children', {
  ref: 'Genre',
  localField: '_id',
  foreignField: 'parentGenre'
});

// statics
genreSchema.statics.getTree = async function (options = {}) {
  const { maxDepth = 5 } = options;

  // Uses MongoDB $graphLookup to build the genre tree server-side
  // $graphLookup traverses parentGenre reference up to maxDepth levels
  const roots = await this.aggregate([
    {
      $match: { isActive: true, parentGenre: null },
    },
    {
      $graphLookup: {
        from:             'genres',
        startWith:        '$_id',
        connectFromField: '_id',
        connectToField:   'parentGenre',
        as:               'descendants',
        maxDepth,
        restrictSearchWithMatch: { isActive: true },
      },
    },
    {
      $project: {
        name: 1, slug: 1, description: 1,
        bookCount: 1, isActive: 1, createdAt: 1, updatedAt: 1,
        parentGenre: 1,
        descendants: {
          $map: {
            input: '$descendants',
            as:    'd',
            in: {
              _id: '$$d._id', id: '$$d._id',
              name: '$$d.name', slug: '$$d.slug',
              description: '$$d.description',
              bookCount: '$$d.bookCount',
              parentGenre: '$$d.parentGenre',
              isActive: '$$d.isActive',
              createdAt: '$$d.createdAt',
              updatedAt: '$$d.updatedAt',
            },
          },
        },
      },
    },
    { $sort: { bookCount: -1, name: 1 } },
  ]);

  // Assemble flat descendants list into nested tree (runs in JS on fetched data, no extra DB query)
  function buildSubTree(parentId, allNodes) {
    return allNodes
      .filter((n) => String(n.parentGenre) === String(parentId))
      .sort((a, b) => b.bookCount - a.bookCount || a.name.localeCompare(b.name))
      .map((n) => ({
        id:          String(n._id),
        name:        n.name,
        slug:        n.slug,
        description: n.description,
        bookCount:   n.bookCount,
        isActive:    n.isActive,
        createdAt:   n.createdAt,
        updatedAt:   n.updatedAt,
        children:    buildSubTree(n._id, allNodes),
      }));
  }

  return roots.map((root) => ({
    id:          String(root._id),
    name:        root.name,
    slug:        root.slug,
    description: root.description,
    bookCount:   root.bookCount,
    isActive:    root.isActive,
    createdAt:   root.createdAt,
    updatedAt:   root.updatedAt,
    children:    buildSubTree(root._id, root.descendants),
  }));
};

genreSchema.statics.getPopular = function (limit = 10) {
  return this.find({ isActive: true }).sort({ bookCount: -1 }).limit(limit);
};

module.exports = mongoose.model('Genre', genreSchema);
