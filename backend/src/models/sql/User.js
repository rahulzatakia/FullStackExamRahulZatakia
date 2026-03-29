const { pool } = require('../../config/postgres');
const bcrypt = require('bcryptjs');

const UserModel = {
  /**
   * Create users table if it doesn't exist
   */
  async createTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'customer',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;
    await pool.query(query);
  },

  /**
   * Create a new user
   */
  async create({ name, email, password, role = 'customer' }) {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const query = `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at
    `;
    const { rows } = await pool.query(query, [name, email, hashedPassword, role]);
    return rows[0];
  },

  /**
   * Find user by email
   */
  async findByEmail(email) {
    const query = `SELECT * FROM users WHERE email = $1`;
    const { rows } = await pool.query(query, [email]);
    return rows[0] || null;
  },

  /**
   * Find user by ID
   */
  async findById(id) {
    const query = `SELECT id, name, email, role, created_at FROM users WHERE id = $1`;
    const { rows } = await pool.query(query, [id]);
    return rows[0] || null;
  },

  /**
   * Verify user password
   */
  async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  },

  /**
   * Top spenders - advanced SQL query
   */
  async getTopSpenders(limit = 5) {
    const query = `
      SELECT
        u.id,
        u.name,
        u.email,
        COUNT(o.id) AS total_orders,
        COALESCE(SUM(o.total_amount), 0) AS total_spent
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id AND o.status != 'cancelled'
      GROUP BY u.id, u.name, u.email
      ORDER BY total_spent DESC
      LIMIT $1
    `;
    const { rows } = await pool.query(query, [limit]);
    return rows;
  }
};

module.exports = UserModel;
