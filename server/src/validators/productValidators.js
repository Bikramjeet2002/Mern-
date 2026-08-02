import { z } from 'zod';
import { PRINT_TYPES } from '../models/Product.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    description: z.string().min(10),
    category: objectId,
    images: z.array(z.string()).default([]),
    price: z.coerce.number().positive(),
    sizes: z.array(z.string()).default([]),
    colors: z.array(z.string()).default([]),
    stock: z.coerce.number().int().min(0).default(0),
    sku: z.string().min(3),
    printTypes: z.array(z.enum(PRINT_TYPES)).default([]),
  }),
});

export const updateProductSchema = z.object({
  body: createProductSchema.shape.body.partial(),
  params: z.object({ id: objectId }),
});

export const listProductsQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    category: objectId.optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    size: z.string().optional(),
    color: z.string().optional(),
    printType: z.enum(PRINT_TYPES).optional(),
    sort: z.enum(['price_asc', 'price_desc', 'newest']).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(12),
  }),
});

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2),
    slug: z
      .string()
      .min(2)
      .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens'),
    description: z.string().optional(),
  }),
});
