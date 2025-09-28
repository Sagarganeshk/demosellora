const pool = require('../config/db');

class Review {
  constructor(data) {
    this.id = data.id;
    this.product_id = data.product_id;
    this.buyer_id = data.buyer_id;
    this.rating = data.rating;
    this.comment = data.comment;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async create(reviewData) {
    const { product_id, buyer_id, rating, comment } = reviewData;
    
    const query = `
      INSERT INTO reviews (product_id, buyer_id, rating, comment)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const values = [product_id, buyer_id, rating, comment];
    
    try {
      const result = await pool.query(query, values);
      return new Review(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  static async findByProduct(productId) {
    const query = `
      SELECT r.*, u.username as buyer_name
      FROM reviews r
      JOIN users u ON r.buyer_id = u.id
      WHERE r.product_id = $1
      ORDER BY r.created_at DESC
    `;
    
    try {
      const result = await pool.query(query, [productId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async findByBuyer(buyerId) {
    const query = `
      SELECT r.*, p.name as product_name, p.image_url
      FROM reviews r
      JOIN products p ON r.product_id = p.id
      WHERE r.buyer_id = $1
      ORDER BY r.created_at DESC
    `;
    
    try {
      const result = await pool.query(query, [buyerId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async getProductRating(productId) {
    const query = `
      SELECT 
        AVG(rating) as average_rating,
        COUNT(*) as total_reviews
      FROM reviews 
      WHERE product_id = $1
    `;
    
    try {
      const result = await pool.query(query, [productId]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async checkIfUserCanReview(productId, buyerId) {
    // Check if user has purchased this product
    const query = `
      SELECT COUNT(*) as purchase_count
      FROM orders o
      JOIN order_items oi ON o.id = oi.order_id
      WHERE o.buyer_id = $1 
        AND oi.product_id = $2 
        AND o.status = 'completed'
    `;
    
    try {
      const result = await pool.query(query, [buyerId, productId]);
      return parseInt(result.rows[0].purchase_count) > 0;
    } catch (error) {
      throw error;
    }
  }

  static async checkIfUserAlreadyReviewed(productId, buyerId) {
    const query = `
      SELECT COUNT(*) as review_count
      FROM reviews 
      WHERE product_id = $1 AND buyer_id = $2
    `;
    
    try {
      const result = await pool.query(query, [productId, buyerId]);
      return parseInt(result.rows[0].review_count) > 0;
    } catch (error) {
      throw error;
    }
  }

  static async getAll() {
    const query = `
      SELECT r.*, u.username as buyer_name, p.name as product_name
      FROM reviews r
      JOIN users u ON r.buyer_id = u.id
      JOIN products p ON r.product_id = p.id
      ORDER BY r.created_at DESC
    `;
    
    try {
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  async update(updateData) {
    const { rating, comment } = updateData;
    
    const query = `
      UPDATE reviews 
      SET rating = $1, comment = $2, updated_at = NOW()
      WHERE id = $3
      RETURNING *
    `;
    
    try {
      const result = await pool.query(query, [rating, comment, this.id]);
      return new Review(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  async delete() {
    const query = 'DELETE FROM reviews WHERE id = $1';
    
    try {
      await pool.query(query, [this.id]);
      return true;
    } catch (error) {
      throw error;
    }
  }

  toJSON() {
    return {
      id: this.id,
      product_id: this.product_id,
      buyer_id: this.buyer_id,
      rating: this.rating,
      comment: this.comment,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

module.exports = Review;

