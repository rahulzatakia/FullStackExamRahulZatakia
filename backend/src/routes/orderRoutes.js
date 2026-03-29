const express = require('express');
const { body } = require('express-validator');
const OrderController = require('../controllers/OrderController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All order routes require authentication
router.use(authenticate);

// Checkout validation
const checkoutValidation = [
  body('shippingAddress').trim().notEmpty().withMessage('Shipping address is required')
];

router.post('/checkout', checkoutValidation, OrderController.checkout);
router.get('/', OrderController.getMyOrders);
router.get('/:id', OrderController.getOrderById);

// Admin-only: update order status
router.patch('/:id/status', requireAdmin, OrderController.updateStatus);

module.exports = router;
