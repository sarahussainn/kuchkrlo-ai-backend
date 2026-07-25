// =============================================
// APP.JS - Main Application Setup
// This file configures the Express server
// =============================================

// Import required packages
const express = require('express'); // Web framework for Node.js
const cors = require('cors'); // Enables cross-origin requests (frontend to backend)
const dotenv = require('dotenv'); // Loads environment variables from .env file

// Load environment variables from .env file
dotenv.config();

// =============================================
// IMPORT ROUTES
// =============================================

// Authentication routes (register, login, profile)
const authRoutes = require('./routes/authRoutes');

// Resume routes (upload, get all, get by id, delete)
const resumeRoutes = require('./routes/resumeRoutes');

// Analysis routes (AI analysis, history, get by id)
const analysisRoutes = require('./routes/analysisRoutes');

// =============================================
// CREATE EXPRESS APP
// =============================================

const app = express();

// =============================================
// MIDDLEWARE - Functions that run on every request
// =============================================

// Enable CORS - Allows frontend websites to call our API
app.use(cors());

// Parse JSON request bodies (for API requests)
app.use(express.json());

// Parse URL-encoded request bodies (for form data from HTML forms)
app.use(express.urlencoded({ extended: true }));

// Parse raw PDF data (for file uploads)
app.use(express.raw({ type: 'application/pdf' }));

// Logging middleware - shows every request in the console
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`); // Logs e.g., "POST /api/auth/login"
    next(); // Continue to the next middleware/route
});

// =============================================
// API ROUTES - All endpoints start with /api
// =============================================

// Authentication routes (register, login, profile)
app.use('/api/auth', authRoutes);

// Resume routes (upload, get all, get by id, delete)
app.use('/api/resume', resumeRoutes);

// Analysis routes (AI analysis, history, get by id)
app.use('/api/analysis', analysisRoutes);

// =============================================
// HOME ROUTE - Test if the server is running
// =============================================

app.get('/', (req, res) => {
    res.json({ 
        message: 'Welcome to KuchKrlo.AI API',
        status: 'Server is running',
        version: '1.0.0',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
                profile: 'GET /api/auth/profile'
            },
            resume: {
                upload: 'POST /api/resume/upload',
                getAll: 'GET /api/resume',
                getById: 'GET /api/resume/:id',
                delete: 'DELETE /api/resume/:id'
            },
            analysis: {
                analyze: 'POST /api/analysis/analyze/:resumeId',
                history: 'GET /api/analysis/history',
                getById: 'GET /api/analysis/:id'
            }
        }
    });
});

// =============================================
// ERROR HANDLER - Catches any errors in routes
// =============================================

app.use((err, req, res, next) => {
    console.error('Error:', err.message); // Log the error
    res.status(500).json({ error: 'Something went wrong' }); // Send generic error response
});

// =============================================
// EXPORT APP - So server.js can start it
// =============================================

module.exports = app;