
const express = require('express');
const router = express.Router();

const {
    createUserBookmark,
    getUserBookmarks,
    getUserBookmarkById,
    updateUserBookmark,
    deleteUserBookmark
} = require('../controllers/bookmarksController');

const apiKeyMiddleware = require('../middleware/apiKeyMiddleware');
const { authorizeSuperAdmin } = require('../middleware/roleMiddleware');

// Super Admin Bookmark CRUD APIs

router.post('/users/:user_id/bookmarks', apiKeyMiddleware, authorizeSuperAdmin, createUserBookmark);

router.get('/users/:user_id/bookmarks', apiKeyMiddleware, authorizeSuperAdmin, getUserBookmarks);

router.get('/users/:user_id/bookmarks/:id', apiKeyMiddleware, authorizeSuperAdmin, getUserBookmarkById);

router.put('/users/:user_id/bookmarks/:id', apiKeyMiddleware, authorizeSuperAdmin, updateUserBookmark);

router.delete('/users/:user_id/bookmarks/:id', apiKeyMiddleware, authorizeSuperAdmin, deleteUserBookmark);

module.exports = router;
