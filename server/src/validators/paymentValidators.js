import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createPaymentSchema = z.object({
  body: z.object({ orderId: objectId }),
});

export const verifyPaymentSchema = z.object({
  body: z.object({
    orderId: objectId,
    transactionId: z.string().optional(),
    simulateFailure: z.boolean().optional(),
  }),
});
