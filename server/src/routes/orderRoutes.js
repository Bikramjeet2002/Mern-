import { Router } from 'express';
import { createOrder, listOrders, getOrder, updateOrderStatus } from '../controllers/orderController.js';
import { validate } from '../middleware/validate.js';
import { createOrderSchema, listOrdersQuerySchema, updateOrderStatusSchema } from '../validators/orderValidators.js';
import { requireAuth } from '../middleware/auth.js';

export const orderRouter = Router();

orderRouter.use(requireAuth);

orderRouter.post('/', validate(createOrderSchema), createOrder);
orderRouter.get('/', validate(listOrdersQuerySchema), listOrders);
orderRouter.get('/:id', getOrder);
orderRouter.patch('/:id/status', validate(updateOrderStatusSchema), updateOrderStatus);
