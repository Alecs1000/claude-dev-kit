import { db } from '../lib/db.js';
export const listProducts = () => db.query('select * from "Product"');
