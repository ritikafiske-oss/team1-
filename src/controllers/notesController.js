
const User = require('../models/User');
const Note = require('../models/Note');
const { successResponse } = require('../utils/responseHelper');

// Hide User ID from Normal User responses
const formatNote = (note, isSuperAdmin) => {
  if (!note || isSuperAdmin) {
    return note;
  }

  const { user_id, ...noteWithoutUserId } = note;
  return noteWithoutUserId;
};

const formatNotes = (notes, isSuperAdmin) => {
  return notes.map(note => formatNote(note, isSuperAdmin));
};


// ===============================
// NORMAL USER NOTES CRUD
// ===============================

// Create Note
exports.createNote = async (req, res, next) => {
  try {
    const { title, content, tags } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Content is required'
      });
    }

    if (
      tags !== undefined &&
      (!Array.isArray(tags) ||
        !tags.every(tag => typeof tag === 'string'))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tags must be an array of strings'
      });
    }

    const noteId = await Note.create(
      req.userId,
      title.trim(),
      content.trim(),
      tags || []
    );

    const note = await Note.findById(
      noteId,
      req.userId,
      req.userRole === 'superadmin'
    );

    return successResponse(
      res,
      201,
      'Note created successfully',
      formatNote(note, req.userRole === 'superadmin')
    );
  } catch (error) {
    next(error);
  }
};


// Get All Notes
exports.getAllNotes = async (req, res, next) => {
  try {
    const notes = await Note.findAll(
      req.userId,
      req.userRole === 'superadmin'
    );

    return successResponse(
      res,
      200,
      'Notes retrieved successfully',
      formatNotes(notes, req.userRole === 'superadmin')
    );
  } catch (error) {
    next(error);
  }
};


// Get Note by ID
exports.getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findById(
      req.params.id,
      req.userId,
      req.userRole === 'superadmin'
    );

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    return successResponse(
      res,
      200,
      'Note retrieved successfully',
      formatNote(note, req.userRole === 'superadmin')
    );
  } catch (error) {
    next(error);
  }
};


// Update Note
exports.updateNote = async (req, res, next) => {
  try {
    const { title, content, tags } = req.body;

    const updated = await Note.update(
      req.params.id,
      req.userId,
      title,
      content,
      tags,
      req.userRole === 'superadmin'
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    const note = await Note.findById(
      req.params.id,
      req.userId,
      req.userRole === 'superadmin'
    );

    return successResponse(
      res,
      200,
      'Note updated successfully',
      formatNote(note, req.userRole === 'superadmin')
    );
  } catch (error) {
    next(error);
  }
};


// Delete Note
exports.deleteNote = async (req, res, next) => {
  try {
    const deleted = await Note.delete(
      req.params.id,
      req.userId,
      req.userRole === 'superadmin'
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    return successResponse(
      res,
      200,
      'Note deleted successfully',
      null
    );
  } catch (error) {
    next(error);
  }
};


// ===============================
// SUPER ADMIN NOTES CRUD
// ===============================

// Create Note for a Specific User
exports.createUserNote = async (req, res, next) => {
  try {
    const { user_id } = req.params;
    const { title, content, tags } = req.body;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Content is required'
      });
    }

    if (
      tags !== undefined &&
      (!Array.isArray(tags) ||
        !tags.every(tag => typeof tag === 'string'))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tags must be an array of strings'
      });
    }

    const noteId = await Note.create(
      user_id,
      title.trim(),
      content.trim(),
      tags || []
    );

    const note = await Note.findById(noteId, user_id);

    return successResponse(res, 201, 'Note created successfully', note);
  } catch (error) {
    next(error);
  }
};


// Get All Notes of a Specific User
exports.getUserNotes = async (req, res, next) => {
  try {
    const { user_id } = req.params;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const notes = await Note.findAll(user_id);

    return successResponse(res, 200, 'User notes retrieved successfully', notes);
  } catch (error) {
    next(error);
  }
};


// Get One Note of a Specific User
exports.getUserNoteById = async (req, res, next) => {
  try {
    const { user_id, id } = req.params;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const note = await Note.findById(id, user_id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found for this user'
      });
    }

    return successResponse(res, 200, 'Note retrieved successfully', note);
  } catch (error) {
    next(error);
  }
};


// Update a Specific User's Note
exports.updateUserNote = async (req, res, next) => {
  try {
    const { user_id, id } = req.params;
    const { title, content, tags } = req.body;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const existingNote = await Note.findById(id, user_id);

    if (!existingNote) {
      return res.status(404).json({
        success: false,
        message: 'Note not found for this user'
      });
    }

    if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Title must be a non-empty string'
      });
    }

    if (content !== undefined && (typeof content !== 'string' || !content.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Content must be a non-empty string'
      });
    }

    if (
      tags !== undefined &&
      (!Array.isArray(tags) ||
        !tags.every(tag => typeof tag === 'string'))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tags must be an array of strings'
      });
    }

    const updated = await Note.update(
      id,
      user_id,
      title !== undefined ? title.trim() : existingNote.title,
      content !== undefined ? content.trim() : existingNote.content,
      tags !== undefined ? tags : existingNote.tags
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Note not found for this user'
      });
    }

    const note = await Note.findById(id, user_id);

    return successResponse(res, 200, 'Note updated successfully', note);
  } catch (error) {
    next(error);
  }
};


// Delete a Specific User's Note
exports.deleteUserNote = async (req, res, next) => {
  try {
    const { user_id, id } = req.params;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const deleted = await Note.delete(id, user_id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Note not found for this user'
      });
    }

    return successResponse(res, 200, 'Note deleted successfully', null);
  } catch (error) {
    next(error);
  }
};
