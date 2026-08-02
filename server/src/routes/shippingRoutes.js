import { Router } from 'express';
import { createShipment, trackShipment } from '../controllers/shippingController.js';
import { validate } from '../middleware/validate.js';
import { createShipmentSchema, trackShipmentSchema } from '../validators/shippingValidators.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const shippingRouter = Router();

shippingRouter.post(
  '/create',
  requireAuth,
  requireRole('admin'),
  validate(createShipmentSchema),
  createShipment
);
shippingRouter.get('/:trackingId', validate(trackShipmentSchema), trackShipment);
