const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, requireRole, requireApproval, optionalAuth } = require('../middlewares/authMiddleware');
const {
  upload,
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getSellerProducts,
  getPendingProducts,
  approveProduct
} = require('../controllers/productController');

const router = express.Router();

// Validation rules
const productValidation = [
  body('name')
    .isLength({ min: 1, max: 200 })
    .withMessage('Product name must be between 1 and 200 characters'),
  body('description')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Product description must be between 1 and 1000 characters'),
  body('price')
    .isFloat({ min: 0.01 })
    .withMessage('Price must be a positive number'),
  body('stock_quantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock quantity must be a non-negative integer'),
  body('category')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Category must be less than 50 characters')
];

// Public routes
router.get('/', optionalAuth, getAllProducts);
router.get('/:id', optionalAuth, getProductById);

// Protected routes
router.post('/', authenticateToken, requireApproval, upload.single('image'), productValidation, createProduct);
router.put('/:id', authenticateToken, requireApproval, productValidation, updateProduct);
router.delete('/:id', authenticateToken, requireApproval, deleteProduct);

// Seller routes
router.get('/seller/my-products', authenticateToken, requireRole('seller'), getSellerProducts);

// Admin routes
router.get('/admin/pending', authenticateToken, requireRole('admin'), getPendingProducts);
router.put('/admin/:id/approve', authenticateToken, requireRole('admin'), approveProduct);

module.exports = router;

