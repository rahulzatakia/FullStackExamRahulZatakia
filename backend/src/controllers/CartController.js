const Cart = require('../models/mongodb/Cart');
const Product = require('../models/mongodb/Product');

const CartController = {
  /**
   * GET /api/cart
   * Get the current user's cart
   */
  async getCart(req, res) {
    try {
      const cart = await Cart.getCartByUserId(req.user.id);
      return res.json(cart);
    } catch (error) {
      console.error('Get cart error:', error);
      return res.status(500).json({ error: 'Failed to fetch cart.' });
    }
  },

  /**
   * POST /api/cart/items
   * Add an item to the cart
   */
  async addItem(req, res) {
    try {
      const { productId, quantity = 1 } = req.body;

      if (!productId) {
        return res.status(400).json({ error: 'productId is required.' });
      }

      // Verify product exists and has enough stock
      const product = await Product.findById(productId);
      if (!product || !product.isActive) {
        return res.status(404).json({ error: 'Product not found.' });
      }

      if (product.stock < quantity) {
        return res.status(400).json({ error: `Only ${product.stock} units available.` });
      }

      const cartItem = {
        productId: product._id,
        productName: product.name,
        price: product.price,
        quantity: parseInt(quantity),
        imageUrl: product.imageUrl,
        category: product.category
      };

      const cart = await Cart.addItem(req.user.id, cartItem);
      return res.json(cart);
    } catch (error) {
      console.error('Add to cart error:', error);
      return res.status(500).json({ error: 'Failed to add item to cart.' });
    }
  },

  /**
   * PUT /api/cart/items/:productId
   * Update item quantity in cart
   */
  async updateItem(req, res) {
    try {
      const { productId } = req.params;
      const { quantity } = req.body;

      if (quantity === undefined) {
        return res.status(400).json({ error: 'quantity is required.' });
      }

      const cart = await Cart.updateItemQuantity(req.user.id, productId, parseInt(quantity));
      return res.json(cart);
    } catch (error) {
      console.error('Update cart item error:', error);
      return res.status(500).json({ error: 'Failed to update cart item.' });
    }
  },

  /**
   * DELETE /api/cart/items/:productId
   * Remove an item from the cart
   */
  async removeItem(req, res) {
    try {
      const { productId } = req.params;
      const cart = await Cart.removeItem(req.user.id, productId);
      return res.json(cart);
    } catch (error) {
      console.error('Remove cart item error:', error);
      return res.status(500).json({ error: 'Failed to remove cart item.' });
    }
  },

  /**
   * DELETE /api/cart
   * Clear the entire cart
   */
  async clearCart(req, res) {
    try {
      await Cart.clearCart(req.user.id);
      return res.json({ message: 'Cart cleared successfully.' });
    } catch (error) {
      console.error('Clear cart error:', error);
      return res.status(500).json({ error: 'Failed to clear cart.' });
    }
  }
};

module.exports = CartController;
