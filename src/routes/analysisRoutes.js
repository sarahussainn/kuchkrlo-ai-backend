// =============================================
// ANALYSIS ROUTES
// Defines API endpoints for AI analysis
// =============================================

// Import dependencies
const express = require('express');
const router = express.Router();

// Import middleware and controllers
const authMiddleware = require('../middleware/auth');
const analysisController = require('../controllers/analysisController');

// All routes require authentication (JWT token)
router.post('/analyze/:id', authMiddleware, analysisController.analyzeResumeById);
router.get('/history', authMiddleware, analysisController.getAnalysisHistory);
router.get('/:id', authMiddleware, analysisController.getAnalysisById);

module.exports = router;