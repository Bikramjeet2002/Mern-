import { Router } from 'express';
import { createPayment, verifyPayment } from '../controllers/paymentController.js';
import { validate } from '../middleware/validate.js';
import { createPaymentSchema, verifyPaymentSchema } from '../validators/paymentValidators.js';
import { requireAuth } from '../middleware/auth.js';

export const paymentRouter = Router();

paymentRouter.use(requireAuth);

paymentRouter.post('/create', validate(createPaymentSchema), createPayment);
paymentRouter.post('/verify', validate(verifyPaymentSchema), verifyPayment);
