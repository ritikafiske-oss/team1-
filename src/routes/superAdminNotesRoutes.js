
const express = require('express');
const router = express.Router();

const {
    createUserNote,
    getUserNotes,
    getUserNoteById,
    updateUserNote,
    deleteUserNote
} = require('../controllers/notesController');

const apiKeyMiddleware = require('../middleware/apiKeyMiddleware');
const { authorizeSuperAdmin } = require('../middleware/roleMiddleware');

// Create Note for a Specific User
router.post('/users/:user_id/notes', apiKeyMiddleware, authorizeSuperAdmin, createUserNote);

// Get All Notes of a Specific User
router.get('/users/:user_id/notes', apiKeyMiddleware, authorizeSuperAdmin, getUserNotes);

// Get One Note of a Specific User
router.get('/users/:user_id/notes/:id', apiKeyMiddleware, authorizeSuperAdmin, getUserNoteById);

// Update a Specific User's Note
router.put('/users/:user_id/notes/:id', apiKeyMiddleware, authorizeSuperAdmin, updateUserNote);

// Delete a Specific User's Note
router.delete('/users/:user_id/notes/:id', apiKeyMiddleware, authorizeSuperAdmin, deleteUserNote);

module.exports = router;
