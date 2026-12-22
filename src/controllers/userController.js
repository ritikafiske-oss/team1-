
const User = require('../models/User');
const { generateApiKey } = require('../utils/apiKey');
const { successResponse, errorResponse } = require('../utils/responseHelper');
const { sendWelcomeEmail } = require('../utils/emailService');

// Create User by Super Admin
exports.createUser = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;
        const role = 'user';

        const existingUser = await User.findByEmail(email);

        if (existingUser) {
            return errorResponse(res, 409, 'User already registered');
        }

        const apiKey = generateApiKey();

        const userId = await User.create(username, email, password, role);

        await User.updateApiKey(userId, apiKey);
             let emailSent = true;

try {
    await sendWelcomeEmail({
        id: userId,
        username,
        email,
        apiKey
    });
} catch (emailError) {
    emailSent = false;
    console.error('Welcome email failed:', emailError.message);
}

       return successResponse(res, 201, 'User created successfully', {
    id: userId,
    username,
    email,
    role,
    apiKey,
    emailSent
});

    } catch (error) {
        next(error);
    }
};

// Get All Users (Super Admin only)
exports.getAllUsers = async (req, res, next) => {
    try {
        const users = await User.findAll();

        return successResponse(
            res,
            200,
            'Users fetched successfully',
            users
        );

    } catch (error) {
        next(error);
    }
};

// Get User by ID (Super Admin only)
exports.getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return errorResponse(res, 404, 'User not found');
        }

        return successResponse(res, 200, 'User fetched successfully', user);

    } catch (error) {
        next(error);
    }
};

// Update User (Super Admin only)
exports.updateUser = async (req, res, next) => {
    try {
        const { username, email } = req.body;
        const userId = req.params.id;

        const existingUser = await User.findById(userId);

        if (!existingUser) {
            return errorResponse(res, 404, 'User not found');
        }

        await User.update(userId, username, email);

        return successResponse(
            res,
            200,
            'User updated successfully',
            { id: userId, username, email }
        );

    } catch (error) {
        next(error);
    }
};

// Delete User (Super Admin only)
exports.deleteUser = async (req, res, next) => {
    try {
        const userId = req.params.id;

        const existingUser = await User.findById(userId);

        if (!existingUser) {
            return errorResponse(res, 404, 'User not found');
        }

        await User.delete(userId);

        return successResponse(
            res,
            200,
            'User deleted successfully'
        );

    } catch (error) {
        next(error);
    }
};