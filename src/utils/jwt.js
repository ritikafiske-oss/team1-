
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Generate Access Token
exports.generateToken = (userId, role) => {
    return jwt.sign(
        {
            id: userId,
            role: role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRE
        }
    );
};

// Verify Access Token
exports.verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
};

// Generate Refresh Token
exports.generateRefreshToken = (userId, role) => {
    return jwt.sign(
        {
            id: userId,
            role: role
        },
        process.env.JWT_REFRESH_SECRET,
        {
            expiresIn: process.env.JWT_REFRESH_EXPIRE
        }
    );
};

// Verify Refresh Token
exports.verifyRefreshToken = (token) => {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};
