import { productRoutes } from './products/routes';
import { createOrder } from './orders/service';
export const routes = { ...productRoutes, 'POST /orders': createOrder };
