
const express = require('express');
const router = express.Router();

const {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
} = require('../controllers/userController');

const apiKeyMiddleware = require('../middleware/apiKeyMiddleware');
const { authorizeSuperAdmin } = require('../middleware/roleMiddleware');

// Super Admin protected User CRUD APIs
router.post('/', apiKeyMiddleware, authorizeSuperAdmin, createUser);
router.get('/', apiKeyMiddleware, authorizeSuperAdmin, getAllUsers);
router.get('/:id', apiKeyMiddleware, authorizeSuperAdmin, getUserById);
router.put('/:id', apiKeyMiddleware, authorizeSuperAdmin, updateUser);
router.delete('/:id', apiKeyMiddleware, authorizeSuperAdmin, deleteUser);

module.exports = router;
