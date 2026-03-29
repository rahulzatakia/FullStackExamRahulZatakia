/**
 * Integration tests for Authentication endpoints
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const request = require('supertest');
const app = require('../app');
const { connectMongoDB } = require('../config/mongodb');
const { pool } = require('../config/postgres');
const UserModel = require('../models/sql/User');

let server;

beforeAll(async () => {
  await connectMongoDB();
  await UserModel.createTable();
  server = app.listen(0); // random port for tests
});

afterAll(async () => {
  // Clean up test user
  await pool.query("DELETE FROM users WHERE email = 'testuser@example.com'");
  await pool.end();
  server.close();
});

describe('Auth Endpoints', () => {
  let authToken;

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(server)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'testuser@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toHaveProperty('email', 'testuser@example.com');
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('should reject registration with duplicate email', async () => {
      const res = await request(server)
        .post('/api/auth/register')
        .send({
          name: 'Test User 2',
          email: 'testuser@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(409);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject registration with invalid email', async () => {
      const res = await request(server)
        .post('/api/auth/register')
        .send({
          name: 'Bad User',
          email: 'not-an-email',
          password: 'password123'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('errors');
    });

    it('should reject registration with short password', async () => {
      const res = await request(server)
        .post('/api/auth/register')
        .send({
          name: 'Bad User',
          email: 'another@example.com',
          password: '123'
        });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const res = await request(server)
        .post('/api/auth/login')
        .send({
          email: 'testuser@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toHaveProperty('email', 'testuser@example.com');
      authToken = res.body.token;
    });

    it('should reject login with wrong password', async () => {
      const res = await request(server)
        .post('/api/auth/login')
        .send({
          email: 'testuser@example.com',
          password: 'wrongpassword'
        });

      expect(res.statusCode).toBe(401);
    });

    it('should reject login with non-existent email', async () => {
      const res = await request(server)
        .post('/api/auth/login')
        .send({
          email: 'nobody@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return user profile with valid token', async () => {
      const res = await request(server)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.user).toHaveProperty('email', 'testuser@example.com');
    });

    it('should reject request without token', async () => {
      const res = await request(server).get('/api/auth/me');
      expect(res.statusCode).toBe(401);
    });

    it('should reject request with invalid token', async () => {
      const res = await request(server)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalidtoken123');

      expect(res.statusCode).toBe(401);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should logout successfully with valid token', async () => {
      const res = await request(server)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('message');
    });
  });
});
