const express = require('express');
const { body } = require('express-validator');
const ProductController = require('../controllers/ProductController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer')
];

// Public routes
router.get('/', ProductController.list);
router.get('/categories', ProductController.getCategories);
router.get('/:id', ProductController.getById);

// Admin-protected routes
router.post('/', authenticate, requireAdmin, productValidation, ProductController.create);
router.put('/:id', authenticate, requireAdmin, productValidation, ProductController.update);
router.delete('/:id', authenticate, requireAdmin, ProductController.remove);

module.exports = router;
