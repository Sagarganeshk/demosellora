const { validationResult } = require('express-validator');
const Review = require('../models/Review');

const createReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { product_id, rating, comment } = req.body;
    const buyer_id = req.user.id;

    // Check if user can review this product (has purchased it)
    const canReview = await Review.checkIfUserCanReview(product_id, buyer_id);
    if (!canReview) {
      return res.status(403).json({
        success: false,
        message: 'You can only review products you have purchased'
      });
    }

    // Check if user has already reviewed this product
    const alreadyReviewed = await Review.checkIfUserAlreadyReviewed(product_id, buyer_id);
    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this product'
      });
    }

    const review = await Review.create({
      product_id,
      buyer_id,
      rating: parseInt(rating),
      comment
    });

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: { review: review.toJSON() }
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create review',
      error: error.message
    });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const reviews = await Review.findByProduct(productId);

    res.json({
      success: true,
      data: { reviews }
    });
  } catch (error) {
    console.error('Get product reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews',
      error: error.message
    });
  }
};

const getProductRating = async (req, res) => {
  try {
    const { productId } = req.params;
    const rating = await Review.getProductRating(productId);

    res.json({
      success: true,
      data: { rating }
    });
  } catch (error) {
    console.error('Get product rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product rating',
      error: error.message
    });
  }
};

const getUserReviews = async (req, res) => {
  try {
    const buyerId = req.user.id;
    const reviews = await Review.findByBuyer(buyerId);

    res.json({
      success: true,
      data: { reviews }
    });
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user reviews',
      error: error.message
    });
  }
};

const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.getAll();

    res.json({
      success: true,
      data: { reviews }
    });
  } catch (error) {
    console.error('Get all reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews',
      error: error.message
    });
  }
};

const updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    // Get the review first
    const existingReview = await Review.findById(id);
    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check if user owns this review
    if (existingReview.buyer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this review'
      });
    }

    const review = new Review(existingReview);
    const updatedReview = await review.update({ rating, comment });

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: { review: updatedReview.toJSON() }
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update review',
      error: error.message
    });
  }
};

const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    // Get the review first
    const existingReview = await Review.findById(id);
    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check if user owns this review or is admin
    if (existingReview.buyer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review'
      });
    }

    const review = new Review(existingReview);
    await review.delete();

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete review',
      error: error.message
    });
  }
};

module.exports = {
  createReview,
  getProductReviews,
  getProductRating,
  getUserReviews,
  getAllReviews,
  updateReview,
  deleteReview
};

