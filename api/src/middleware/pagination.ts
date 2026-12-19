import { z } from "zod";

export type Page = { page: number; limit: number };

// Page number and page size of a list, for use inside a query schema. Query values are text, so
// coerce turns "2" into 2. The default is the first page with 12 items; the maximum is 50 items.
export const pageFields = {
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
};

// Validates the query of a list without filters: only page and limit.
export const pageSchema = z.strictObject(pageFields);

// The `meta` part of a paginated answer (docs/api/conventions.md).
export function pageMeta({ page, limit }: Page, total: number) {
  const totalPages = Math.ceil(total / limit);
  return { page, limit, total, totalPages, hasNext: page < totalPages };
}
