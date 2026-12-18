import type { Collection, Document, Filter, FindOptions, WithId } from "mongodb";
import { z } from "zod";

// Page number and page size of a list, for use inside a query schema. Query values are text, so
// coerce turns "2" into 2. The default is the first page with 12 items; the maximum is 50 items.
export const pageFields = {
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
};

// Runs a find for one page and returns the items with the `meta` of docs/api/conventions.md.
export async function findPage<T extends Document>(
  collection: Collection<T>,
  filter: Filter<T>,
  { page, limit }: { page: number; limit: number },
  options: FindOptions,
): Promise<{ data: WithId<T>[]; meta: object }> {
  const [data, total] = await Promise.all([
    collection.find(filter, { ...options, skip: (page - 1) * limit, limit }).toArray(),
    collection.countDocuments(filter),
  ]);
  const totalPages = Math.ceil(total / limit);
  return { data, meta: { page, limit, total, totalPages, hasNext: page < totalPages } };
}
