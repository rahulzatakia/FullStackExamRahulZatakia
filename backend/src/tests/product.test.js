/**
 * Integration tests for Product endpoints
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const request = require('supertest');
const app = require('../app');
const { connectMongoDB } = require('../config/mongodb');
const { pool } = require('../config/postgres');
const ProductModel = require('../models/mongodb/Product');

let server;
let productId;

beforeAll(async () => {
  await connectMongoDB();
  server = app.listen(0);
});

afterAll(async () => {
  if (server) server.close();
  try {
    await pool.end();
  } catch {
    /* pool unused if Mongo hook failed */
  }
});

describe('Product Endpoints', () => {
  describe('GET /api/products', () => {
    it('should list products with pagination', async () => {
      const res = await request(server)
        .get('/api/products')
        .query({ page: 1, limit: 10 });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('products');
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('page', 1);
      expect(Array.isArray(res.body.products)).toBe(true);
    });

    it('should search products by name', async () => {
      const res = await request(server)
        .get('/api/products')
        .query({ search: 'laptop', page: 1, limit: 10 });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('products');
    });

    it('should filter products by category', async () => {
      const res = await request(server)
        .get('/api/products')
        .query({ category: 'Electronics', page: 1, limit: 10 });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('products');
    });

    it('should sort products by price', async () => {
      const res = await request(server)
        .get('/api/products')
        .query({ page: 1, limit: 10, sort: 'price', order: 'asc' });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('products');
    });
  });

  describe('GET /api/products/:id', () => {
    it('should fetch a single product', async () => {
      // First get a product ID
      const listRes = await request(server)
        .get('/api/products')
        .query({ page: 1, limit: 1 });

      if (listRes.body.products.length > 0) {
        productId = listRes.body.products[0]._id;

        const res = await request(server)
          .get(`/api/products/${productId}`);

        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('_id', productId);
        expect(res.body).toHaveProperty('name');
        expect(res.body).toHaveProperty('price');
      }
    });

    it('should return 404 for non-existent product', async () => {
      const res = await request(server)
        .get('/api/products/5f7b3c5c5c5c5c5c5c5c5c5c');

      expect(res.statusCode).toBe(404);
    });
  });

  describe('GET /api/products/categories', () => {
    it('should list all categories', async () => {
      const res = await request(server)
        .get('/api/products/categories');

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.categories)).toBe(true);
    });
  });
});
