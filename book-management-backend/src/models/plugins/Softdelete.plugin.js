// Soft delete plugin for Mongoose schemas. Adds `isDeleted` and `deletedAt` fields, and modifies find queries to exclude soft-deleted documents by default. Provides `softDelete` and `restore` instance methods.
module.exports = function softDeletePlugin(schema) {
  schema.add({
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null }
  });

  schema.pre(/^find/, function () {
    const filter = this.getFilter();
    if (filter.includeDeleted === true) {
      delete filter.includeDeleted;
    } else {
      this.where({ isDeleted: { $ne: true } });
    }
  });

  schema.methods.softDelete = function () {
    this.isDeleted = true;
    this.deletedAt = new Date();
    return this.save();
  };

  schema.methods.restore = function () {
    this.isDeleted = false;
    this.deletedAt = null;
    return this.save();
  };
};
