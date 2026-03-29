/**
 * Integration tests for Cart endpoints
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const request = require('supertest');
const app = require('../app');
const { connectMongoDB } = require('../config/mongodb');
const { pool } = require('../config/postgres');
const UserModel = require('../models/sql/User');

let server;
let token;
let userId;
let productId;

beforeAll(async () => {
  await connectMongoDB();
  await UserModel.createTable();
  server = app.listen(0);

  // Register and login a test user
  const registerRes = await request(server)
    .post('/api/auth/register')
    .send({
      name: 'Cart Test User',
      email: 'cart-test@example.com',
      password: 'password123'
    });

  token = registerRes.body.token;
  userId = registerRes.body.user.id;

  // Get a product for testing
  const productsRes = await request(server)
    .get('/api/products')
    .query({ page: 1, limit: 1 });

  if (productsRes.body.products.length > 0) {
    productId = productsRes.body.products[0]._id;
  }
});

afterAll(async () => {
  await pool.query("DELETE FROM users WHERE email = 'cart-test@example.com'");
  await pool.end();
  server.close();
});

describe('Cart Endpoints', () => {
  describe('GET /api/cart', () => {
    it('should get user cart', async () => {
      const res = await request(server)
        .get('/api/cart')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('items');
      expect(res.body).toHaveProperty('totalPrice');
    });

    it('should reject without auth token', async () => {
      const res = await request(server)
        .get('/api/cart');

      expect(res.statusCode).toBe(401);
    });
  });

  describe('POST /api/cart/items', () => {
    it('should add item to cart', async () => {
      if (!productId) return;

      const res = await request(server)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({
          productId,
          quantity: 1
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('items');
    });

    it('should reject adding more than available stock', async () => {
      if (!productId) return;

      const res = await request(server)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({
          productId,
          quantity: 9999
        });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('PUT /api/cart/items/:productId', () => {
    it('should update item quantity', async () => {
      if (!productId) return;

      // First add item
      await request(server)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ productId, quantity: 1 });

      // Then update
      const res = await request(server)
        .put(`/api/cart/items/${productId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ quantity: 2 });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('items');
    });
  });

  describe('DELETE /api/cart/items/:productId', () => {
    it('should remove item from cart', async () => {
      if (!productId) return;

      const res = await request(server)
        .delete(`/api/cart/items/${productId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
    });
  });

  describe('DELETE /api/cart', () => {
    it('should clear entire cart', async () => {
      const res = await request(server)
        .delete('/api/cart')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
    });
  });
});
