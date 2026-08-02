import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createShipmentSchema = z.object({
  body: z.object({ orderId: objectId }),
});

export const trackShipmentSchema = z.object({
  params: z.object({ trackingId: z.string().min(3) }),
});
