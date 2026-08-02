import { Router } from 'express';
import { authRouter } from './authRoutes.js';
import { productRouter } from './productRoutes.js';
import { categoryRouter } from './categoryRoutes.js';
import { cartRouter } from './cartRoutes.js';
import { uploadRouter } from './uploadRoutes.js';
import { orderRouter } from './orderRoutes.js';
import { paymentRouter } from './paymentRoutes.js';
import { shippingRouter } from './shippingRoutes.js';
import { adminRouter } from './adminRoutes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/products', productRouter);
apiRouter.use('/categories', categoryRouter);
apiRouter.use('/cart', cartRouter);
apiRouter.use('/uploads', uploadRouter);
apiRouter.use('/orders', orderRouter);
apiRouter.use('/payments', paymentRouter);
apiRouter.use('/shipping', shippingRouter);
apiRouter.use('/admin', adminRouter);
