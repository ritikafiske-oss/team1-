
const express = require('express');
const router = express.Router();

const {
  createNote,
  getAllNotes,
  getNoteById,
  updateNote,
  deleteNote
} = require('../controllers/notesController');

const apiKeyMiddleware = require('../middleware/apiKeyMiddleware');

// Create Note
router.post('/', apiKeyMiddleware, createNote);

// Get All Notes
router.get('/', apiKeyMiddleware, getAllNotes);

// Get Note by ID
router.get('/:id', apiKeyMiddleware, getNoteById);

// Update Note
router.put('/:id', apiKeyMiddleware, updateNote);

// Delete Note
router.delete('/:id', apiKeyMiddleware, deleteNote);

module.exports = router;
