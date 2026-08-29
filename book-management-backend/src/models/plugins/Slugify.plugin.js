'use strict';

// Slugify plugin for Mongoose schemas: generates URL-friendly slug from source field (default: name)
module.exports = function slugifyPlugin(schema, options = {}) {
  const { sourceField = 'name', slugField = 'slug' } = options;

  schema.pre('validate', function () {
    // Regenerate when slug is empty or source field was modified on existing doc
    const shouldRegenerate = !this[slugField] || (!this.isNew && this.isModified(sourceField));

    if (shouldRegenerate && this[sourceField]) {
      this[slugField] = String(this[sourceField])
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }
  });
};
