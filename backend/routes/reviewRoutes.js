const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, requireRole } = require('../middlewares/authMiddleware');
const {
  createReview,
  getProductReviews,
  getProductRating,
  getUserReviews,
  getAllReviews,
  updateReview,
  deleteReview
} = require('../controllers/reviewController');

const router = express.Router();

// Validation rules
const reviewValidation = [
  body('product_id')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Comment must be less than 500 characters')
];

const updateReviewValidation = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Comment must be less than 500 characters')
];

// Public routes
router.get('/product/:productId', getProductReviews);
router.get('/product/:productId/rating', getProductRating);

// Protected routes
router.post('/', authenticateToken, reviewValidation, createReview);
router.get('/my-reviews', authenticateToken, getUserReviews);
router.put('/:id', authenticateToken, updateReviewValidation, updateReview);
router.delete('/:id', authenticateToken, deleteReview);

// Admin routes
router.get('/admin/all', authenticateToken, requireRole('admin'), getAllReviews);

module.exports = router;

