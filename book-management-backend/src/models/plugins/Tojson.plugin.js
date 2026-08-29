'use strict';

// toJSON plugin for Mongoose schemas: includes virtuals, renames _id to id, removes __v
module.exports = function toJSONPlugin(schema) {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      return ret;
    },
  });

  schema.set('toObject', { virtuals: true });
};
