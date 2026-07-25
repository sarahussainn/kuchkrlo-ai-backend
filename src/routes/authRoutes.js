// Routes for authentication
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

// Public routes (no token needed)
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected route (token required)
router.get('/profile', authMiddleware, authController.getProfile);

module.exports = router;