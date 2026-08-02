import { Router } from 'express';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { validate } from '../middleware/validate.js';
import {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
} from '../validators/productValidators.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const productRouter = Router();

productRouter.get('/', validate(listProductsQuerySchema), listProducts);
productRouter.get('/:id', getProduct);

productRouter.post(
  '/',
  requireAuth,
  requireRole('admin'),
  validate(createProductSchema),
  createProduct
);
productRouter.put(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate(updateProductSchema),
  updateProduct
);
productRouter.delete('/:id', requireAuth, requireRole('admin'), deleteProduct);
