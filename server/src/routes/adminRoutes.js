import { Router } from 'express';
import { getDashboard, listCustomers } from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('admin'));

adminRouter.get('/dashboard', getDashboard);
adminRouter.get('/customers', listCustomers);
