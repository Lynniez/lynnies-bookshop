import { Router } from 'express';
import {
  getProducts, getProductById, createProduct, updateProduct, deleteProduct,
} from '../controllers/productController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

// TP3: a valid token is enough. Set REQUIRE_ADMIN=true in .env to also require the admin role.
const guard = process.env.REQUIRE_ADMIN === 'true' ? [protect, adminOnly] : [protect];

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', ...guard, createProduct);
router.put('/:id', ...guard, updateProduct);
router.delete('/:id', ...guard, deleteProduct);
export default router;
