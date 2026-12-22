
const express = require('express');
const router = express.Router();

const {
    loginUser,
    logoutUser,
    refreshAccessToken
} = require('../controllers/authController');

const apiKeyMiddleware = require('../middleware/apiKeyMiddleware');

const {
    validateLogin,
    handleValidationErrors
} = require('../middleware/validators');

// Public Login API
router.post(
    '/login',
    validateLogin,
    handleValidationErrors,
    loginUser
);

// Refresh Access Token API
router.post('/refresh', refreshAccessToken);

// Protected Logout API
router.post('/logout', apiKeyMiddleware, logoutUser);

module.exports = router;
