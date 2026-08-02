import { Router } from 'express';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { validate } from '../middleware/validate.js';
import { createCategorySchema } from '../validators/productValidators.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const categoryRouter = Router();

categoryRouter.get('/', listCategories);
categoryRouter.post(
  '/',
  requireAuth,
  requireRole('admin'),
  validate(createCategorySchema),
  createCategory
);
categoryRouter.put('/:id', requireAuth, requireRole('admin'), updateCategory);
categoryRouter.delete('/:id', requireAuth, requireRole('admin'), deleteCategory);
