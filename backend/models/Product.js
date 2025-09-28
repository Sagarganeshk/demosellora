const pool = require('../config/db');

class Product {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
    this.price = data.price;
    this.image_url = data.image_url;
    this.seller_id = data.seller_id;
    this.is_approved = data.is_approved;
    this.stock_quantity = data.stock_quantity;
    this.category = data.category;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async create(productData) {
    const { 
      name, 
      description, 
      price, 
      image_url, 
      seller_id, 
      stock_quantity = 0,
      category = 'general'
    } = productData;
    
    const query = `
      INSERT INTO products (name, description, price, image_url, seller_id, stock_quantity, category, is_approved)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    
    const values = [name, description, price, image_url, seller_id, stock_quantity, category, false];
    
    try {
      const result = await pool.query(query, values);
      return new Product(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = `
      SELECT p.*, u.username as seller_name
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.id = $1
    `;
    
    try {
      const result = await pool.query(query, [id]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      throw error;
    }
  }

  static async getAllApproved(limit = 20, offset = 0) {
    const query = `
      SELECT p.*, u.username as seller_name
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.is_approved = true AND u.is_approved = true
      ORDER BY p.created_at DESC
      LIMIT $1 OFFSET $2
    `;
    
    try {
      const result = await pool.query(query, [limit, offset]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async getBySeller(sellerId) {
    const query = `
      SELECT p.*, u.username as seller_name
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.seller_id = $1
      ORDER BY p.created_at DESC
    `;
    
    try {
      const result = await pool.query(query, [sellerId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async getPendingApproval() {
    const query = `
      SELECT p.*, u.username as seller_name
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.is_approved = false
      ORDER BY p.created_at ASC
    `;
    
    try {
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async search(searchTerm, limit = 20, offset = 0) {
    const query = `
      SELECT p.*, u.username as seller_name
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.is_approved = true 
        AND u.is_approved = true
        AND (p.name ILIKE $1 OR p.description ILIKE $1 OR p.category ILIKE $1)
      ORDER BY p.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    try {
      const result = await pool.query(query, [`%${searchTerm}%`, limit, offset]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  async update(updateData) {
    const { name, description, price, stock_quantity, category } = updateData;
    
    const query = `
      UPDATE products 
      SET name = $1, description = $2, price = $3, stock_quantity = $4, category = $5, updated_at = NOW()
      WHERE id = $6
      RETURNING *
    `;
    
    try {
      const result = await pool.query(query, [name, description, price, stock_quantity, category, this.id]);
      return new Product(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  async updateApproval(isApproved) {
    const query = 'UPDATE products SET is_approved = $1, updated_at = NOW() WHERE id = $2 RETURNING *';
    
    try {
      const result = await pool.query(query, [isApproved, this.id]);
      return new Product(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  async delete() {
    const query = 'DELETE FROM products WHERE id = $1';
    
    try {
      await pool.query(query, [this.id]);
      return true;
    } catch (error) {
      throw error;
    }
  }

  async updateStock(quantity) {
    const query = 'UPDATE products SET stock_quantity = $1, updated_at = NOW() WHERE id = $2 RETURNING *';
    
    try {
      const result = await pool.query(query, [quantity, this.id]);
      return new Product(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      price: this.price,
      image_url: this.image_url,
      seller_id: this.seller_id,
      is_approved: this.is_approved,
      stock_quantity: this.stock_quantity,
      category: this.category,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

module.exports = Product;

