const pool = require('../config/db');

class Order {
  constructor(data) {
    this.id = data.id;
    this.buyer_id = data.buyer_id;
    this.total_amount = data.total_amount;
    this.status = data.status;
    this.shipping_address = data.shipping_address;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async create(orderData) {
    const { buyer_id, total_amount, shipping_address } = orderData;
    
    const query = `
      INSERT INTO orders (buyer_id, total_amount, shipping_address, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const values = [buyer_id, total_amount, shipping_address, 'pending'];
    
    try {
      const result = await pool.query(query, values);
      return new Order(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = `
      SELECT o.*, u.username as buyer_name
      FROM orders o
      JOIN users u ON o.buyer_id = u.id
      WHERE o.id = $1
    `;
    
    try {
      const result = await pool.query(query, [id]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      throw error;
    }
  }

  static async getByBuyer(buyerId) {
    const query = `
      SELECT o.*, u.username as buyer_name
      FROM orders o
      JOIN users u ON o.buyer_id = u.id
      WHERE o.buyer_id = $1
      ORDER BY o.created_at DESC
    `;
    
    try {
      const result = await pool.query(query, [buyerId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async getBySeller(sellerId) {
    const query = `
      SELECT DISTINCT o.*, u.username as buyer_name
      FROM orders o
      JOIN users u ON o.buyer_id = u.id
      JOIN order_items oi ON o.id = oi.order_id
      JOIN products p ON oi.product_id = p.id
      WHERE p.seller_id = $1
      ORDER BY o.created_at DESC
    `;
    
    try {
      const result = await pool.query(query, [sellerId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async getAll() {
    const query = `
      SELECT o.*, u.username as buyer_name
      FROM orders o
      JOIN users u ON o.buyer_id = u.id
      ORDER BY o.created_at DESC
    `;
    
    try {
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  async updateStatus(status) {
    const query = 'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *';
    
    try {
      const result = await pool.query(query, [status, this.id]);
      return new Order(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  async getOrderItems() {
    const query = `
      SELECT oi.*, p.name as product_name, p.price, p.image_url, u.username as seller_name
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN users u ON p.seller_id = u.id
      WHERE oi.order_id = $1
    `;
    
    try {
      const result = await pool.query(query, [this.id]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  toJSON() {
    return {
      id: this.id,
      buyer_id: this.buyer_id,
      total_amount: this.total_amount,
      status: this.status,
      shipping_address: this.shipping_address,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

// OrderItem class for managing order items
class OrderItem {
  constructor(data) {
    this.id = data.id;
    this.order_id = data.order_id;
    this.product_id = data.product_id;
    this.quantity = data.quantity;
    this.price = data.price;
  }

  static async create(orderItemData) {
    const { order_id, product_id, quantity, price } = orderItemData;
    
    const query = `
      INSERT INTO order_items (order_id, product_id, quantity, price)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const values = [order_id, product_id, quantity, price];
    
    try {
      const result = await pool.query(query, values);
      return new OrderItem(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  static async getByOrder(orderId) {
    const query = `
      SELECT oi.*, p.name as product_name, p.image_url, u.username as seller_name
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN users u ON p.seller_id = u.id
      WHERE oi.order_id = $1
    `;
    
    try {
      const result = await pool.query(query, [orderId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  toJSON() {
    return {
      id: this.id,
      order_id: this.order_id,
      product_id: this.product_id,
      quantity: this.quantity,
      price: this.price
    };
  }
}

module.exports = { Order, OrderItem };

