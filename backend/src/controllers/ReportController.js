const OrderModel = require('../models/sql/Order');
const UserModel = require('../models/sql/User');
const OrderItemModel = require('../models/sql/OrderItem');
const SaleLine = require('../models/mongodb/SaleLine');

const ReportController = {
  /**
   * GET /api/reports/daily-revenue
   * SQL: Daily revenue for the last 7 days
   */
  async getDailyRevenue(req, res) {
    try {
      const data = await OrderModel.getDailyRevenue();
      return res.json({
        report: 'Daily Revenue (Last 7 Days)',
        data
      });
    } catch (error) {
      console.error('Daily revenue report error:', error);
      return res.status(500).json({ error: 'Failed to generate daily revenue report.' });
    }
  },

  /**
   * GET /api/reports/top-spenders
   * SQL: Top 5 users by total spending
   */
  async getTopSpenders(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 5;
      const data = await UserModel.getTopSpenders(limit);
      return res.json({
        report: 'Top Spenders',
        data
      });
    } catch (error) {
      console.error('Top spenders report error:', error);
      return res.status(500).json({ error: 'Failed to generate top spenders report.' });
    }
  },

  /**
   * GET /api/reports/product-revenue
   * SQL: Revenue per product
   */
  async getProductRevenue(req, res) {
    try {
      const data = await OrderItemModel.getProductRevenue();
      return res.json({
        report: 'Product Revenue',
        data
      });
    } catch (error) {
      console.error('Product revenue report error:', error);
      return res.status(500).json({ error: 'Failed to generate product revenue report.' });
    }
  },

  /**
   * GET /api/reports/category-summary
   * MongoDB: Sales revenue grouped by category (aggregation on sale records)
   */
  async getCategorySummary(req, res) {
    try {
      const raw = await SaleLine.salesByCategory();
      return res.json({
        report: 'Sales by Category',
        data: raw.map((item) => ({
          category: item._id,
          unitsSold: item.unitsSold,
          revenue: Math.round(item.revenue * 100) / 100
        }))
      });
    } catch (error) {
      console.error('Category summary report error:', error);
      return res.status(500).json({ error: 'Failed to generate category summary report.' });
    }
  },

  /**
   * GET /api/reports
   * Return all reports combined
   */
  async getAllReports(req, res) {
    try {
      const [dailyRevenue, topSpenders, productRevenue, categorySummaryRaw] = await Promise.all([
        OrderModel.getDailyRevenue(),
        UserModel.getTopSpenders(5),
        OrderItemModel.getProductRevenue(),
        SaleLine.salesByCategory()
      ]);

      return res.json({
        dailyRevenue: { report: 'Daily Revenue (Last 7 Days)', data: dailyRevenue },
        topSpenders: { report: 'Top Spenders', data: topSpenders },
        productRevenue: { report: 'Product Revenue', data: productRevenue },
        categorySummary: {
          report: 'Sales by Category',
          data: categorySummaryRaw.map((item) => ({
            category: item._id,
            unitsSold: item.unitsSold,
            revenue: Math.round(item.revenue * 100) / 100
          }))
        }
      });
    } catch (error) {
      console.error('All reports error:', error);
      return res.status(500).json({ error: 'Failed to generate reports.' });
    }
  }
};

module.exports = ReportController;
