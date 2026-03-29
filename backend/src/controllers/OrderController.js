const { validationResult } = require('express-validator');
const OrderModel = require('../models/sql/Order');
const Cart = require('../models/mongodb/Cart');
const Product = require('../models/mongodb/Product');
const SaleLine = require('../models/mongodb/SaleLine');

const OrderController = {
  /**
   * POST /api/orders/checkout
   * Place an order from the current cart
   */
  async checkout(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { shippingAddress } = req.body;
      const userId = req.user.id;

      // Get current cart
      const cart = await Cart.getCartByUserId(userId);
      if (!cart.items || cart.items.length === 0) {
        return res.status(400).json({ error: 'Cart is empty. Add items before checkout.' });
      }

      const orderItems = [];
      for (const item of cart.items) {
        const product = await Product.findById(item.productId);
        if (!product || !product.isActive) {
          return res.status(400).json({ error: `Product "${item.productName}" is no longer available.` });
        }
        if (product.stock < item.quantity) {
          return res.status(400).json({
            error: `Insufficient stock for "${item.productName}". Available: ${product.stock}`
          });
        }
        const category = item.category || product.category;
        orderItems.push({
          productId: item.productId.toString(),
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.price,
          category
        });
      }

      const totalAmount = cart.totalPrice;

      // Create order in SQL (uses DB transaction internally)
      const order = await OrderModel.create({
        userId,
        items: orderItems,
        totalAmount,
        shippingAddress
      });

      await SaleLine.insertMany(
        orderItems.map((line) => ({
          orderId: order.id,
          userId,
          productId: line.productId,
          productName: line.productName,
          category: line.category,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          lineTotal: line.unitPrice * line.quantity
        }))
      );

      // Decrement stock for each product in MongoDB
      for (const item of cart.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -item.quantity }
        });
      }

      // Clear cart after successful checkout
      await Cart.clearCart(userId);

      return res.status(201).json({
        message: 'Order placed successfully.',
        order
      });
    } catch (error) {
      console.error('Checkout error:', error);
      return res.status(500).json({ error: 'Checkout failed.' });
    }
  },

  /**
   * GET /api/orders
   * Get all orders for the current user
   */
  async getMyOrders(req, res) {
    try {
      const orders = await OrderModel.findByUserId(req.user.id);
      return res.json({ orders });
    } catch (error) {
      console.error('Get orders error:', error);
      return res.status(500).json({ error: 'Failed to fetch orders.' });
    }
  },

  /**
   * GET /api/orders/:id
   * Get a specific order by ID (only if it belongs to the user)
   */
  async getOrderById(req, res) {
    try {
      const order = await OrderModel.findById(parseInt(req.params.id));
      if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
      }

      // Only allow the order owner to view it (or admin)
      if (order.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied.' });
      }

      return res.json(order);
    } catch (error) {
      console.error('Get order error:', error);
      return res.status(500).json({ error: 'Failed to fetch order.' });
    }
  },

  /**
   * PATCH /api/orders/:id/status
   * Update order status (admin only)
   */
  async updateStatus(req, res) {
    try {
      const { status } = req.body;
      const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      }

      const order = await OrderModel.updateStatus(parseInt(req.params.id), status);
      if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
      }

      return res.json({ message: 'Order status updated.', order });
    } catch (error) {
      console.error('Update order status error:', error);
      return res.status(500).json({ error: 'Failed to update order status.' });
    }
  }
};

module.exports = OrderController;
