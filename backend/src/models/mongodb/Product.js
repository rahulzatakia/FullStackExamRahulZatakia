const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      index: true // index for fast name searches
    },
    description: {
      type: String,
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true // index for fast category filtering
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative']
    },
    imageUrl: {
      type: String,
      default: ''
    },
    tags: [String],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Text index for full-text search on name and description
productSchema.index({ name: 'text', description: 'text', category: 'text' });

// Static method: list products with pagination and search
productSchema.statics.listProducts = async function ({ page = 1, limit = 12, search, category, sortBy = 'createdAt', sortOrder = -1 }) {
  const skip = (page - 1) * limit;
  const query = { isActive: true };

  if (search) {
    query.$text = { $search: search };
  }
  if (category) {
    query.category = { $regex: category, $options: 'i' };
  }

  const [products, total] = await Promise.all([
    this.find(query)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit)
      .lean(),
    this.countDocuments(query)
  ]);

  return {
    products,
    total,
    page,
    totalPages: Math.ceil(total / limit)
  };
};

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
