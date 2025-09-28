const pool = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
  constructor(data) {
    this.id = data.id;
    this.username = data.username;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role;
    this.is_approved = data.is_approved;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async create(userData) {
    const { username, email, password, role = 'buyer' } = userData;
    
    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    const query = `
      INSERT INTO users (username, email, password, role, is_approved)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, username, email, role, is_approved, created_at
    `;
    
    const values = [username, email, hashedPassword, role, role === 'admin' ? true : false];
    
    try {
      const result = await pool.query(query, values);
      return new User(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    
    try {
      const result = await pool.query(query, [email]);
      return result.rows.length > 0 ? new User(result.rows[0]) : null;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = 'SELECT * FROM users WHERE id = $1';
    
    try {
      const result = await pool.query(query, [id]);
      return result.rows.length > 0 ? new User(result.rows[0]) : null;
    } catch (error) {
      throw error;
    }
  }

  static async findByUsername(username) {
    const query = 'SELECT * FROM users WHERE username = $1';
    
    try {
      const result = await pool.query(query, [username]);
      return result.rows.length > 0 ? new User(result.rows[0]) : null;
    } catch (error) {
      throw error;
    }
  }

  static async getAllSellers() {
    const query = `
      SELECT id, username, email, role, is_approved, created_at
      FROM users 
      WHERE role = 'seller'
      ORDER BY created_at DESC
    `;
    
    try {
      const result = await pool.query(query);
      return result.rows.map(row => new User(row));
    } catch (error) {
      throw error;
    }
  }

  async updateApproval(isApproved) {
    const query = 'UPDATE users SET is_approved = $1, updated_at = NOW() WHERE id = $2 RETURNING *';
    
    try {
      const result = await pool.query(query, [isApproved, this.id]);
      return new User(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  async update(updateData) {
    const { username, email } = updateData;
    
    const query = `
      UPDATE users 
      SET username = $1, email = $2, updated_at = NOW()
      WHERE id = $3
      RETURNING *
    `;
    
    try {
      const result = await pool.query(query, [username, email, this.id]);
      return new User(result.rows[0]);
    } catch (error) {
      throw error;
    }
  }

  async validatePassword(password) {
    return await bcrypt.compare(password, this.password);
  }

  toJSON() {
    return {
      id: this.id,
      username: this.username,
      email: this.email,
      role: this.role,
      is_approved: this.is_approved,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

module.exports = User;
