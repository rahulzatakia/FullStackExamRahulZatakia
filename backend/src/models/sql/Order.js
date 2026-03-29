const { pool } = require('../../config/postgres');

const OrderModel = {
  /**
   * Create orders and order_items tables
   */
  async createTables() {
    const ordersTable = `
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(50) DEFAULT 'pending',
        total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
        shipping_address TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;
    const orderItemsTable = `
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id VARCHAR(255) NOT NULL,
        product_name VARCHAR(255) NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price DECIMAL(10, 2) NOT NULL,
        subtotal DECIMAL(10, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;
    // Index on user_id for fast order lookups
    const indexQuery = `
      CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
      CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
      CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
    `;
    await pool.query(ordersTable);
    await pool.query(orderItemsTable);
    await pool.query(indexQuery);
  },

  /**
   * Create a new order with items (uses transaction to avoid partial inserts)
   */
  async create({ userId, items, totalAmount, shippingAddress }) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const orderResult = await client.query(
        `INSERT INTO orders (user_id, total_amount, shipping_address, status)
         VALUES ($1, $2, $3, 'confirmed')
         RETURNING *`,
        [userId, totalAmount, shippingAddress]
      );
      const order = orderResult.rows[0];

      // Bulk insert order items
      for (const item of items) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price)
           VALUES ($1, $2, $3, $4, $5)`,
          [order.id, item.productId, item.productName, item.quantity, item.unitPrice]
        );
      }

      await client.query('COMMIT');

      // Return full order with items
      return await this.findById(order.id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  /**
   * Find order by ID with items
   */
  async findById(orderId) {
    const orderQuery = `SELECT * FROM orders WHERE id = $1`;
    const itemsQuery = `SELECT * FROM order_items WHERE order_id = $1`;

    const [orderResult, itemsResult] = await Promise.all([
      pool.query(orderQuery, [orderId]),
      pool.query(itemsQuery, [orderId])
    ]);

    if (!orderResult.rows[0]) return null;

    return {
      ...orderResult.rows[0],
      items: itemsResult.rows
    };
  },

  /**
   * Find all orders by user ID
   */
  async findByUserId(userId) {
    const query = `
      SELECT
        o.*,
        json_agg(
          json_build_object(
            'id', oi.id,
            'product_id', oi.product_id,
            'product_name', oi.product_name,
            'quantity', oi.quantity,
            'unit_price', oi.unit_price,
            'subtotal', oi.subtotal
          )
        ) AS items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.user_id = $1
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `;
    const { rows } = await pool.query(query, [userId]);
    return rows;
  },

  /**
   * Daily revenue for the last 7 days - advanced SQL query
   */
  async getDailyRevenue() {
    const query = `
      SELECT
        DATE(o.created_at) AS date,
        COUNT(o.id) AS order_count,
        COALESCE(SUM(o.total_amount), 0) AS revenue
      FROM orders o
      WHERE o.created_at >= NOW() - INTERVAL '7 days'
        AND o.status != 'cancelled'
      GROUP BY DATE(o.created_at)
      ORDER BY date DESC
    `;
    const { rows } = await pool.query(query);
    return rows;
  },

  /**
   * Update order status
   */
  async updateStatus(orderId, status) {
    const query = `
      UPDATE orders SET status = $1, updated_at = NOW()
      WHERE id = $2 RETURNING *
    `;
    const { rows } = await pool.query(query, [status, orderId]);
    return rows[0] || null;
  }
};

module.exports = OrderModel;
