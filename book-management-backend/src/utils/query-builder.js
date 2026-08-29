'use strict';

// Builds a Mongoose sort object from a validated sortBy string (e.g. "title:asc,createdAt:desc")
function buildSortFromQuery(sortBy, allowedFields, defaultSort, textSort, hasTextQuery = false) {
  if (!sortBy) {
    return hasTextQuery && textSort ? textSort : defaultSort;
  }

  const sortObj = {};
  sortBy.split(',').forEach((part) => {
    const [rawField, rawDir] = part.trim().split(':');
    const field = rawField?.trim();
    if (field && allowedFields.includes(field)) {
      sortObj[field] = rawDir?.trim() === 'desc' ? -1 : 1;
    }
  });

  return Object.keys(sortObj).length > 0
    ? sortObj
    : (hasTextQuery && textSort ? textSort : defaultSort);
}

// Builds a Mongoose filter from common list-query fields (resource-specific fields handled per-service)
function buildBaseFilter(query) {
  const filter = {};
  if (query.isActive !== undefined) {filter.isActive = query.isActive;}
  return filter;
}

module.exports = { buildSortFromQuery, buildBaseFilter };
