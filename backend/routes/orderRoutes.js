const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, requireRole } = require('../middlewares/authMiddleware');
const {
  createOrder,
  getOrderById,
  getBuyerOrders,
  getSellerOrders,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');

const router = express.Router();

// Validation rules
const orderValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),
  body('items.*.product_id')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer'),
  body('shipping_address')
    .isLength({ min: 10, max: 500 })
    .withMessage('Shipping address must be between 10 and 500 characters')
];

const statusValidation = [
  body('status')
    .isIn(['pending', 'processing', 'shipped', 'completed', 'cancelled'])
    .withMessage('Status must be one of: pending, processing, shipped, completed, cancelled')
];

// Protected routes
router.post('/', authenticateToken, orderValidation, createOrder);
router.get('/my-orders', authenticateToken, getBuyerOrders);
router.get('/seller-orders', authenticateToken, requireRole('seller'), getSellerOrders);
router.get('/:id', authenticateToken, getOrderById);
router.put('/:id/status', authenticateToken, statusValidation, updateOrderStatus);

// Admin routes
router.get('/admin/all', authenticateToken, requireRole('admin'), getAllOrders);

module.exports = router;

