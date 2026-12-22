
const express = require('express');
const router = express.Router();

const {
  createBookmark,
  getAllBookmarks,
  getBookmarkById,
  updateBookmark,
  deleteBookmark
} = require('../controllers/bookmarksController');

const apiKeyMiddleware = require('../middleware/apiKeyMiddleware');

// Create Bookmark
router.post('/', apiKeyMiddleware, createBookmark);

// Get All Bookmarks
router.get('/', apiKeyMiddleware, getAllBookmarks);

// Get Bookmark by ID
router.get('/:id', apiKeyMiddleware, getBookmarkById);

// Update Bookmark
router.put('/:id', apiKeyMiddleware, updateBookmark);

// Delete Bookmark
router.delete('/:id', apiKeyMiddleware, deleteBookmark);

module.exports = router;
