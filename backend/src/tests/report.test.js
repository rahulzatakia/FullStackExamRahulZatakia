/**
 * Integration tests for Report endpoints
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const request = require('supertest');
const app = require('../app');
const { connectMongoDB } = require('../config/mongodb');
const { pool } = require('../config/postgres');
const UserModel = require('../models/sql/User');

let server;
let adminToken;
let customerToken;

beforeAll(async () => {
  await connectMongoDB();
  await UserModel.createTable();
  server = app.listen(0);

  // Create admin user
  const adminRes = await request(server)
    .post('/api/auth/register')
    .send({
      name: 'Admin User',
      email: 'admin-report@example.com',
      password: 'password123'
    });

  adminToken = adminRes.body.token;

  // Make user admin in database
  await pool.query(
    "UPDATE users SET role = 'admin' WHERE email = 'admin-report@example.com'"
  );

  // Create customer user
  const customerRes = await request(server)
    .post('/api/auth/register')
    .send({
      name: 'Customer User',
      email: 'customer-report@example.com',
      password: 'password123'
    });

  customerToken = customerRes.body.token;
});

afterAll(async () => {
  await pool.query("DELETE FROM users WHERE email IN ('admin-report@example.com', 'customer-report@example.com')");
  await pool.end();
  server.close();
});

describe('Report Endpoints', () => {
  describe('GET /api/reports', () => {
    it('should get all reports (admin only)', async () => {
      const res = await request(server)
        .get('/api/reports')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('dailyRevenue');
      expect(res.body).toHaveProperty('topSpenders');
      expect(res.body).toHaveProperty('productRevenue');
      expect(res.body).toHaveProperty('categorySummary');
    });

    it('should reject customer access to reports', async () => {
      const res = await request(server)
        .get('/api/reports')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.statusCode).toBe(403);
    });

    it('should reject unauthenticated access', async () => {
      const res = await request(server)
        .get('/api/reports');

      expect(res.statusCode).toBe(401);
    });
  });

  describe('GET /api/reports/daily-revenue', () => {
    it('should get daily revenue (admin only)', async () => {
      const res = await request(server)
        .get('/api/reports/daily-revenue')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/reports/top-spenders', () => {
    it('should get top spenders (admin only)', async () => {
      const res = await request(server)
        .get('/api/reports/top-spenders')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/reports/product-revenue', () => {
    it('should get product revenue (admin only)', async () => {
      const res = await request(server)
        .get('/api/reports/product-revenue')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/reports/category-summary', () => {
    it('should get category summary (admin only)', async () => {
      const res = await request(server)
        .get('/api/reports/category-summary')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});
