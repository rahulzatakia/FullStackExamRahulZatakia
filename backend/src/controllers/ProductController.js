const { validationResult } = require('express-validator');
const Product = require('../models/mongodb/Product');

const ProductController = {
  /**
   * GET /api/products
   * List products with pagination, search, and category filter
   */
  async list(req, res) {
    try {
      const {
        page = 1,
        limit = 12,
        search,
        category,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const result = await Product.listProducts({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        category,
        sortBy,
        sortOrder: sortOrder === 'asc' ? 1 : -1
      });

      return res.json(result);
    } catch (error) {
      console.error('List products error:', error);
      return res.status(500).json({ error: 'Failed to fetch products.' });
    }
  },

  /**
   * GET /api/products/:id
   * Get a single product by ID
   */
  async getById(req, res) {
    try {
      const product = await Product.findById(req.params.id).lean();
      if (!product) {
        return res.status(404).json({ error: 'Product not found.' });
      }
      return res.json(product);
    } catch (error) {
      console.error('Get product error:', error);
      return res.status(500).json({ error: 'Failed to fetch product.' });
    }
  },

  /**
   * POST /api/products
   * Create a new product (admin only)
   */
  async create(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, description, price, category, stock, imageUrl, tags } = req.body;
      const product = await Product.create({
        name,
        description,
        price,
        category,
        stock,
        imageUrl,
        tags
      });
      return res.status(201).json(product);
    } catch (error) {
      console.error('Create product error:', error);
      return res.status(500).json({ error: 'Failed to create product.' });
    }
  },

  /**
   * PUT /api/products/:id
   * Update an existing product (admin only)
   */
  async update(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const product = await Product.findByIdAndUpdate(
        req.params.id,
        { ...req.body },
        { new: true, runValidators: true }
      );
      if (!product) {
        return res.status(404).json({ error: 'Product not found.' });
      }
      return res.json(product);
    } catch (error) {
      console.error('Update product error:', error);
      return res.status(500).json({ error: 'Failed to update product.' });
    }
  },

  /**
   * DELETE /api/products/:id
   * Soft-delete a product (admin only)
   */
  async remove(req, res) {
    try {
      const product = await Product.findByIdAndUpdate(
        req.params.id,
        { isActive: false },
        { new: true }
      );
      if (!product) {
        return res.status(404).json({ error: 'Product not found.' });
      }
      return res.json({ message: 'Product removed successfully.' });
    } catch (error) {
      console.error('Remove product error:', error);
      return res.status(500).json({ error: 'Failed to remove product.' });
    }
  },

  /**
   * GET /api/products/categories
   * Get all distinct categories
   */
  async getCategories(req, res) {
    try {
      const categories = await Product.distinct('category', { isActive: true });
      return res.json({ categories });
    } catch (error) {
      console.error('Get categories error:', error);
      return res.status(500).json({ error: 'Failed to fetch categories.' });
    }
  }
};

module.exports = ProductController;
