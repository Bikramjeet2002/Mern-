import { Router } from 'express';
import { getCart, addCartItem, updateCartItem, removeCartItem } from '../controllers/cartController.js';
import { validate } from '../middleware/validate.js';
import { addCartItemSchema, updateCartItemSchema } from '../validators/cartValidators.js';
import { requireAuth } from '../middleware/auth.js';

export const cartRouter = Router();

cartRouter.use(requireAuth);

cartRouter.get('/', getCart);
cartRouter.post('/', validate(addCartItemSchema), addCartItem);
cartRouter.put('/:id', validate(updateCartItemSchema), updateCartItem);
cartRouter.delete('/:id', removeCartItem);
