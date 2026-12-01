import { db } from '../lib/db.js';
import { listProducts } from '../products/service.js';
export async function createOrder() {
  await listProducts();
  return db.query('insert into "Order" default values');
}
