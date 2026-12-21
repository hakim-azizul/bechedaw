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

// Every sort that a dashboard list can offer, as a MongoDB sort order (docs/api/conventions.md).
// `_id` breaks ties, so paging never shows an item twice or skips one.
const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  name: { name: 1, _id: 1 },
  amount_desc: { amount: -1, _id: -1 },
  amount_asc: { amount: 1, _id: 1 },
  rating_desc: { rating: -1, _id: -1 },
  rating_asc: { rating: 1, _id: 1 },
} as const;

export type SortName = keyof typeof SORTS;

// Validates ?sort= of one list: only the names that this list allows. Without it, the first one.
export const sortField = <T extends SortName>(...names: [T, ...T[]]) => z.enum(names).default(names[0]);

export const sortOrder = (name: SortName) => SORTS[name];

// The `meta` part of a paginated answer (docs/api/conventions.md).
export function pageMeta({ page, limit }: Page, total: number) {
  const totalPages = Math.ceil(total / limit);
  return { page, limit, total, totalPages, hasNext: page < totalPages };
}
