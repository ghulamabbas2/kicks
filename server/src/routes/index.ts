// Mounts every feature router under /api (see docs/api.md).
import { Router } from 'express';

import { authRouter } from './auth-routes.js';
import { cartRouter } from './cart-routes.js';
import { orderRouter } from './order-routes.js';
import { productRouter } from './product-routes.js';
import { statsRouter } from './stats-routes.js';

export const apiRouter = Router();

apiRouter.use('/admin/stats', statsRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/cart', cartRouter);
apiRouter.use('/orders', orderRouter);
apiRouter.use('/products', productRouter);
