const express = require('express');
const ReportController = require('../controllers/ReportController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/', ReportController.getAllReports);
router.get('/daily-revenue', ReportController.getDailyRevenue);
router.get('/top-spenders', ReportController.getTopSpenders);
router.get('/product-revenue', ReportController.getProductRevenue);
router.get('/category-summary', ReportController.getCategorySummary);

module.exports = router;
