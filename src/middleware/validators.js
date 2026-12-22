
const { body, validationResult } = require('express-validator');
const { errorResponse } = require('../utils/responseHelper');

// Registration validation
exports.validateRegister = [
    body('username')
        .trim()
        .isLength({ min: 3, max: 50 })
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username must be 3-50 alphanumeric characters'),

    body('email')
        .trim()
        .isEmail()
        .normalizeEmail()
        .withMessage('Invalid email format'),

    body('password')
        .isLength({ min: 8 })
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must be at least 8 characters with uppercase, lowercase, and number'),
];

// Login validation
exports.validateLogin = [
    body('email')
        .isEmail()
        .withMessage('Invalid email'),

    body('password')
        .notEmpty()
        .withMessage('Password required'),
];

// Note validation
exports.validateNote = [
    body('title')
        .trim()
        .isLength({ min: 1, max: 200 })
        .withMessage('Title required (max 200 chars)'),

    body('content').optional().trim(),

    body('tags')
        .optional()
        .isArray()
        .withMessage('Tags must be an array'),
];

// Bookmark validation
exports.validateBookmark = [
    body('url')
        .isURL()
        .withMessage('Invalid URL format'),

    body('title').optional().trim().isLength({ max: 200 }),

    body('description').optional().trim(),

    body('category').optional().trim().isLength({ max: 50 }),

    body('tags')
        .optional()
        .isArray()
        .withMessage('Tags must be an array'),
];

// Handle validation errors
exports.handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const formattedErrors = {};

        errors.array().forEach(err => {
            formattedErrors[err.path] = err.msg;
        });

        return errorResponse(res, 400, 'Validation error', formattedErrors);
    }

    next();
};
