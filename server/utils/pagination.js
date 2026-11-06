export const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 10;

export function getPageParams(query) {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || DEFAULT_LIMIT;
  return { page, limit, skip: (page - 1) * limit };
}

export function buildPagination({ page, limit, total }) {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
