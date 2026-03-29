const { pool } = require('../../config/postgres');

const OrderItemModel = {
  /**
   * Find all items for a given order
   */
  async findByOrderId(orderId) {
    const query = `SELECT * FROM order_items WHERE order_id = $1`;
    const { rows } = await pool.query(query, [orderId]);
    return rows;
  },

  /**
   * Get total revenue per product (advanced join query)
   */
  async getProductRevenue() {
    const query = `
      SELECT
        oi.product_id,
        oi.product_name,
        SUM(oi.quantity) AS total_quantity_sold,
        SUM(oi.subtotal) AS total_revenue
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      WHERE o.status != 'cancelled'
      GROUP BY oi.product_id, oi.product_name
      ORDER BY total_revenue DESC
    `;
    const { rows } = await pool.query(query);
    return rows;
  }
};

module.exports = OrderItemModel;
