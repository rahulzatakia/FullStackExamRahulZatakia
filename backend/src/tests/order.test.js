/**
 * Integration tests for Order endpoints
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
let orderId;
let productId;

beforeAll(async () => {
  await connectMongoDB();
  await UserModel.createTable();
  server = app.listen(0);

  // Register and login a test user
  const registerRes = await request(server)
    .post('/api/auth/register')
    .send({
      name: 'Order Test User',
      email: 'order-test@example.com',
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

    // Add item to cart
    await request(server)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId, quantity: 1 });
  }
});

afterAll(async () => {
  await pool.query("DELETE FROM users WHERE email = 'order-test@example.com'");
  await pool.end();
  server.close();
});

describe('Order Endpoints', () => {
  describe('POST /api/orders/checkout', () => {
    it('should create an order from cart', async () => {
      const res = await request(server)
        .post('/api/orders/checkout')
        .set('Authorization', `Bearer ${token}`)
        .send({
          shippingAddress: '123 Main St, City, State 12345'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.order).toBeDefined();
      expect(Array.isArray(res.body.order.items)).toBe(true);
      expect(res.body.order.items.length).toBeGreaterThan(0);

      orderId = res.body.order.id;
    });

    it('should reject checkout with empty cart', async () => {
      // Create a new user with empty cart
      const registerRes = await request(server)
        .post('/api/auth/register')
        .send({
          name: 'Empty Cart User',
          email: 'empty-cart@example.com',
          password: 'password123'
        });

      const emptyToken = registerRes.body.token;

      const res = await request(server)
        .post('/api/orders/checkout')
        .set('Authorization', `Bearer ${emptyToken}`)
        .send({
          shippingAddress: '123 Main St, City, State 12345'
        });

      expect(res.statusCode).toBe(400);

      // Cleanup
      await pool.query("DELETE FROM users WHERE email = 'empty-cart@example.com'");
    });
  });

  describe('GET /api/orders', () => {
    it('should get user order history', async () => {
      const res = await request(server)
        .get('/api/orders')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.orders)).toBe(true);
    });
  });

  describe('GET /api/orders/:id', () => {
    it('should get specific order', async () => {
      if (!orderId) return;

      const res = await request(server)
        .get(`/api/orders/${orderId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('id', orderId);
      expect(res.body).toHaveProperty('items');
    });

    it('should reject access to other user orders', async () => {
      if (!orderId) return;

      // Create another user
      const registerRes = await request(server)
        .post('/api/auth/register')
        .send({
          name: 'Other User',
          email: 'other-user@example.com',
          password: 'password123'
        });

      const otherToken = registerRes.body.token;

      const res = await request(server)
        .get(`/api/orders/${orderId}`)
        .set('Authorization', `Bearer ${otherToken}`);

      expect(res.statusCode).toBe(403);

      // Cleanup
      await pool.query("DELETE FROM users WHERE email = 'other-user@example.com'");
    });
  });
});
