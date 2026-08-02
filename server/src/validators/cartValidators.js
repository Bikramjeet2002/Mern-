import { z } from 'zod';
import { PRINT_LOCATIONS } from '../config/constants.js';
import { PRINT_TYPES } from '../models/Product.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const addCartItemSchema = z.object({
  body: z.object({
    product: objectId,
    size: z.string().min(1),
    color: z.string().min(1),
    quantity: z.coerce.number().int().min(1).max(100),
    printType: z.enum(PRINT_TYPES),
    printLocation: z.enum(PRINT_LOCATIONS),
    designUrl: z
      .string()
      .regex(/^(\/uploads\/|https?:\/\/)/, 'designUrl must be an uploaded file path or a URL')
      .optional()
      .nullable(),
  }),
});

export const updateCartItemSchema = z.object({
  body: z.object({
    quantity: z.coerce.number().int().min(1).max(100),
  }),
  params: z.object({ id: objectId }),
});
