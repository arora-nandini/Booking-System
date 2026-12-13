import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { authenticateToken, authorizeAdmin } from '../../src/middleware/authMiddleware.js';

import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

const app = express();

app.get('/protected', authenticateToken, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
});

app.get('/admin', authenticateToken, authorizeAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin access granted'
  });
});

const generateToken = (role = 'user') => {
  return jwt.sign(
    { id: 'test-user-id', role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
};

describe('JWT Authentication Middleware', () => {
  describe('authenticateToken', () => {
    test('should allow access with a valid JWT', async () => {
      const token = generateToken();

      const response = await request(app)
        .get('/protected')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.user.id).toBe('test-user-id');
    });

    test('should reject requests without a token', async () => {
      const response = await request(app).get('/protected');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should reject an invalid JWT', async () => {
      const response = await request(app)
        .get('/protected')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('authorizeAdmin', () => {
    test('should allow admin users to access admin routes', async () => {
      const token = generateToken('admin');

      const response = await request(app)
        .get('/admin')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Admin access granted');
    });

    test('should reject regular users from admin routes', async () => {
      const token = generateToken('user');

      const response = await request(app)
        .get('/admin')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });
});