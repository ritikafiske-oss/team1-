
const User = require('../models/User');

const docsApiKeyMiddleware = async (req, res, next) => {
    try {
        const apiKey = req.headers['x-api-key'];

        if (!apiKey) {
            return res.status(401).json({
                success: false,
                message: 'API key is required to access documentation'
            });
        }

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

        next();

    } catch (error) {
        next(error);
    }
};

module.exports = docsApiKeyMiddleware;
