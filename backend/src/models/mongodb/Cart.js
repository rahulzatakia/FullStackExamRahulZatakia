const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    productName: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
      default: 1
    },
    imageUrl: {
      type: String,
      default: ''
    },
    category: {
      type: String,
      default: ''
    }
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: Number, // references SQL user id
      required: true,
      unique: true,
      index: true
    },
    items: [cartItemSchema]
  },
  {
    timestamps: true
  }
);

// Virtual: total price
cartSchema.virtual('totalPrice').get(function () {
  return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

// Static: get cart by userId with total
cartSchema.statics.getCartByUserId = async function (userId) {
  const cart = await this.findOne({ userId }).lean();
  if (!cart) return { userId, items: [], totalPrice: 0 };

  const totalPrice = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { ...cart, totalPrice };
};

// Static: add or update item in cart
cartSchema.statics.addItem = async function (userId, item) {
  let cart = await this.findOne({ userId });
  if (!cart) {
    cart = new this({ userId, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (i) => i.productId.toString() === item.productId.toString()
  );

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity += item.quantity || 1;
  } else {
    cart.items.push(item);
  }

  await cart.save();
  return Cart.getCartByUserId(userId);
};

// Static: remove item from cart
cartSchema.statics.removeItem = async function (userId, productId) {
  const cart = await this.findOne({ userId });
  if (!cart) throw new Error('Cart not found');

  cart.items = cart.items.filter((i) => i.productId.toString() !== productId.toString());
  await cart.save();
  return Cart.getCartByUserId(userId);
};

// Static: update quantity
cartSchema.statics.updateItemQuantity = async function (userId, productId, quantity) {
  const cart = await this.findOne({ userId });
  if (!cart) throw new Error('Cart not found');

  const item = cart.items.find((i) => i.productId.toString() === productId.toString());
  if (!item) throw new Error('Item not found in cart');

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i.productId.toString() !== productId.toString());
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  return Cart.getCartByUserId(userId);
};

// Static: clear cart
cartSchema.statics.clearCart = async function (userId) {
  await this.findOneAndUpdate({ userId }, { items: [] });
};

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;
