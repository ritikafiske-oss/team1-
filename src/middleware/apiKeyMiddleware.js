
const User = require('../models/User');
const { verifyToken } = require('../utils/jwt');

const apiKeyMiddleware = async (req, res, next) => {
    try {
        // Check API Key first
        const apiKey = req.headers['x-api-key'];

        if (apiKey) {
            const user = await User.findByApiKey(apiKey);

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid API key'
                });
            }

            req.user = user;
            req.userId = user.id;
            req.userRole = user.role;

            return next();
        }

        // If API Key is not provided, check JWT Access Token
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];

            const decoded = verifyToken(token);

            req.userId = decoded.id;
            req.userRole = decoded.role;

            return next();
        }

        return res.status(401).json({
            success: false,
            message: 'API key or Bearer token is required'
        });

    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Access token expired'
            });
        }

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid access token'
            });
        }

        next(error);
    }
};

module.exports = apiKeyMiddleware;
