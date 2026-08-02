import { z } from 'zod';
import { ALL_ORDER_STATUSES } from '../config/orderStatus.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

const addressSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(7),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  postalCode: z.string().min(3),
  country: z.string().min(2),
});

export const createOrderSchema = z.object({
  body: z.object({
    shippingAddress: addressSchema,
  }),
});

export const listOrdersQuerySchema = z.object({
  query: z.object({
    status: z.enum(ALL_ORDER_STATUSES).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
  }),
});

export const updateOrderStatusSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    status: z.enum(ALL_ORDER_STATUSES),
    note: z.string().optional(),
  }),
});
