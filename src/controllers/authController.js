
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/responseHelper');
const logger = require('../utils/logger');
const crypto = require('crypto');
const {
    generateToken,
    generateRefreshToken,
    verifyRefreshToken
} = require('../utils/jwt');

// Register User (No public registration route)
const registerUser = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        const existingUser = await User.findByEmail(email);

        if (existingUser) {
            return errorResponse(res, 409, 'User already registered');
        }

        const userId = await User.create(username, email, password);

        return successResponse(res, 201, 'User registered successfully', {
            id: userId,
            username,
            email
        });
    } catch (error) {
        next(error);
    }
};

// Login User
const loginUser = async (req, res, next) => {
    try {
        // Get email and password
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findByEmail(email);

        if (!user) {
            logger.warn('Login failed', {
                email,
                loginStatus: 'Failed',
                reason: 'Invalid email',
                date: new Date().toISOString(),
                ipAddress: req.ip,
                endpoint: req.originalUrl,
                method: req.method,
                statusCode: 401,
                userAgent: req.get('user-agent')
            });

            return errorResponse(res, 401, 'Invalid email or password');
        }

        // Verify password
        const isPasswordValid = await User.comparePassword(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            logger.warn('Login failed', {
                userId: user.id,
                username: user.username,
                email: user.email,
                loginStatus: 'Failed',
                reason: 'Invalid password',
                date: new Date().toISOString(),
                ipAddress: req.ip,
                endpoint: req.originalUrl,
                method: req.method,
                statusCode: 401,
                userAgent: req.get('user-agent')
            });

            return errorResponse(res, 401, 'Invalid email or password');
        }

        // Get assigned API key
        const apiKey = user.api_key;

        if (!apiKey) {
            return errorResponse(
                res,
                401,
                'API key not assigned to this user'
            );
        }

        // Generate Access and Refresh Tokens
        const accessToken = generateToken(user.id, user.role);
        const refreshToken = generateRefreshToken(user.id, user.role);

        // Hash refresh token before storing in database
        const tokenHash = crypto
            .createHash('sha256')
            .update(refreshToken)
            .digest('hex');

        // Get refresh token expiry date
        const decoded = verifyRefreshToken(refreshToken);
        const expiresAt = new Date(decoded.exp * 1000);

        // Save hashed refresh token
        await User.saveRefreshToken(user.id, tokenHash, expiresAt);

        // Log successful login
        logger.info('Login successful', {
            userId: user.id,
            username: user.username,
            email: user.email,
            loginStatus: 'Success',
            date: new Date().toISOString(),
            ipAddress: req.ip,
            endpoint: req.originalUrl,
            method: req.method,
            statusCode: 200,
            userAgent: req.get('user-agent')
        });

        // Send API key, JWT tokens and user details
        return successResponse(res, 200, 'Login successful', {
            apiKey,
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        logger.error('Login error', {
            error: error.message,
            stack: error.stack,
            date: new Date().toISOString(),
            ipAddress: req.ip,
            endpoint: req.originalUrl,
            method: req.method
        });

        next(error);
    }
};


 // Refresh Access Token
const refreshAccessToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return errorResponse(res, 401, 'Refresh token is required');
        }

        // Verify refresh token
        const decoded = verifyRefreshToken(refreshToken);

        // Hash refresh token
        const tokenHash = crypto
            .createHash('sha256')
            .update(refreshToken)
            .digest('hex');

        // Check token in database
        const storedToken = await User.findRefreshToken(tokenHash);

        if (!storedToken || storedToken.user_id !== decoded.id) {
            return errorResponse(res, 401, 'Invalid or expired refresh token');
        }

        // Generate new access token
        const accessToken = generateToken(decoded.id, decoded.role);

        return successResponse(res, 200, 'Access token refreshed successfully', {
            accessToken
        });

    } catch (error) {
        return errorResponse(res, 401, 'Invalid or expired refresh token');
    }
};


// Logout User
const logoutUser = async (req, res, next) => {
    try {
        return successResponse(res, 200, 'Logged out successfully');
    } catch (error) {
        next(error);
    }
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken
};