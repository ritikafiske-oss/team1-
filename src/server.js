const pool = require('./config/database');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { verifyMailer } = require('./config/mailer');

// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const notesRoutes = require('./routes/notesRoutes');
const superAdminNotesRoutes = require('./routes/superAdminNotesRoutes');
const bookmarksRoutes = require('./routes/bookmarksRoutes');
const superAdminBookmarkRoutes = require('./routes/superAdminBookmarkRoutes');

// Middleware
const { errorHandler } = require('./middleware/errorHandler');
const { authenticate } = require('./middleware/authMiddleware');
const docsApiKeyMiddleware = require('./middleware/docsApiKeyMiddleware');

const app = express();

// Global Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});

app.use(limiter);

// API Documentation - API Key Protected
app.get('/api/v1/docs', docsApiKeyMiddleware, (req, res) => {
    res.sendFile(path.join(__dirname, '../docs/api-integration.html'));
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/notes', notesRoutes);
app.use('/api/v1/superadmin', superAdminNotesRoutes);
app.use('/api/v1/bookmarks', bookmarksRoutes);
app.use('/api/v1/superadmin', superAdminBookmarkRoutes);

// JWT Test Route
app.get('/api/v1/test-auth', authenticate, (req, res) => {
    res.status(200).json({
        success: true,
        message: 'JWT authentication successful',
        userId: req.userId
    });
});

// Health Check - Server and Database Connectivity
app.get('/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        res.status(200).json({
            success: true,
            message: 'Server and database are healthy',
            database: 'Connected',
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        res.status(503).json({
            success: false,
            message: 'Server is running but database connection failed',
            database: 'Disconnected',
            timestamp: new Date().toISOString()
        });
    }
});

// Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);

    await verifyMailer();
});

module.exports = app;
