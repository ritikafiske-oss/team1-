
const User = require('../models/User');
const Bookmark = require('../models/Bookmark');
const { successResponse } = require('../utils/responseHelper');
console.log('Bookmark.create:', typeof Bookmark.create);

// Hide User ID from Normal User responses
const formatBookmark = (bookmark, isSuperAdmin) => {
  if (!bookmark || isSuperAdmin) {
    return bookmark;
  }

  const { user_id, ...bookmarkWithoutUserId } = bookmark;
  return bookmarkWithoutUserId;
};

// Format multiple bookmarks
const formatBookmarks = (bookmarks, isSuperAdmin) => {
  return bookmarks.map(bookmark =>
    formatBookmark(bookmark, isSuperAdmin)
  );
};


// ===============================
// NORMAL USER BOOKMARK CRUD
// ===============================

// Create Bookmark
exports.createBookmark = async (req, res, next) => {
  try {
    const { url, title, description, category, tags } = req.body;

    const bookmarkId = await Bookmark.create(
      req.userId,
      url,
      title,
      description,
      category,
      tags
    );

    const bookmark = await Bookmark.findById(
      bookmarkId,
      req.userId,
      req.userRole === 'superadmin'
    );

    return successResponse(
      res,
      201,
      'Bookmark created successfully',
      formatBookmark(bookmark, req.userRole === 'superadmin')
    );
  } catch (error) {
    next(error);
  }
};


// Get All Bookmarks
exports.getAllBookmarks = async (req, res, next) => {
  try {
    const isSuperAdmin = req.userRole === 'superadmin';

    const bookmarks = await Bookmark.findAll(
      req.userId,
      isSuperAdmin
    );

    return successResponse(
      res,
      200,
      'Bookmarks retrieved successfully',
      formatBookmarks(bookmarks, isSuperAdmin)
    );
  } catch (error) {
    next(error);
  }
};


// Get Bookmark by ID
exports.getBookmarkById = async (req, res, next) => {
  try {
    const isSuperAdmin = req.userRole === 'superadmin';

    const bookmark = await Bookmark.findById(
      req.params.id,
      req.userId,
      isSuperAdmin
    );

    if (!bookmark) {
      return res.status(404).json({
        success: false,
        message: 'Bookmark not found'
      });
    }

    return successResponse(
      res,
      200,
      'Bookmark retrieved successfully',
      formatBookmark(bookmark, isSuperAdmin)
    );
  } catch (error) {
    next(error);
  }
};


// Update Bookmark
exports.updateBookmark = async (req, res, next) => {
  try {
    const { url, title, description, category, tags } = req.body;
    const isSuperAdmin = req.userRole === 'superadmin';

    const updated = await Bookmark.update(
      req.params.id,
      req.userId,
      url,
      title,
      description,
      category,
      tags,
      isSuperAdmin
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Bookmark not found'
      });
    }

    const bookmark = await Bookmark.findById(
      req.params.id,
      req.userId,
      isSuperAdmin
    );

    return successResponse(
      res,
      200,
      'Bookmark updated successfully',
      formatBookmark(bookmark, isSuperAdmin)
    );
  } catch (error) {
    next(error);
  }
};


// Delete Bookmark
exports.deleteBookmark = async (req, res, next) => {
  try {
    const deleted = await Bookmark.delete(
      req.params.id,
      req.userId,
      req.userRole === 'superadmin'
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Bookmark not found'
      });
    }

    return successResponse(
      res,
      200,
      'Bookmark deleted successfully',
      null
    );
  } catch (error) {
    next(error);
  }
};


// ===============================
// SUPER ADMIN BOOKMARK CRUD
// ===============================

// Create Bookmark for a Specific User
exports.createUserBookmark = async (req, res, next) => {
  try {
    const { user_id } = req.params;
    const { url, title, description, category, tags } = req.body;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (typeof url !== 'string' || !url.trim()) {
      return res.status(400).json({
        success: false,
        message: 'URL is required'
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

    const bookmarkId = await Bookmark.create(
      user_id,
      url.trim(),
      title,
      description,
      category,
      tags || []
    );

    const bookmark = await Bookmark.findById(bookmarkId, user_id);

    return successResponse(
      res,
      201,
      'Bookmark created successfully',
      bookmark
    );
  } catch (error) {
    next(error);
  }
};


// Get All Bookmarks of a Specific User
exports.getUserBookmarks = async (req, res, next) => {
  try {
    const { user_id } = req.params;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const bookmarks = await Bookmark.findAll(user_id);

    return successResponse(
      res,
      200,
      'User bookmarks retrieved successfully',
      bookmarks
    );
  } catch (error) {
    next(error);
  }
};


// Get One Bookmark of a Specific User
exports.getUserBookmarkById = async (req, res, next) => {
  try {
    const { user_id, id } = req.params;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const bookmark = await Bookmark.findById(id, user_id);

    if (!bookmark) {
      return res.status(404).json({
        success: false,
        message: 'Bookmark not found for this user'
      });
    }

    return successResponse(
      res,
      200,
      'Bookmark retrieved successfully',
      bookmark
    );
  } catch (error) {
    next(error);
  }
};


// Update a Specific User's Bookmark
exports.updateUserBookmark = async (req, res, next) => {
  try {
    const { user_id, id } = req.params;
    const { url, title, description, category, tags } = req.body;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const existingBookmark = await Bookmark.findById(id, user_id);

    if (!existingBookmark) {
      return res.status(404).json({
        success: false,
        message: 'Bookmark not found for this user'
      });
    }

    if (url !== undefined && (typeof url !== 'string' || !url.trim())) {
      return res.status(400).json({
        success: false,
        message: 'URL must be a non-empty string'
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

    const updated = await Bookmark.update(
      id,
      user_id,
      url !== undefined ? url.trim() : existingBookmark.url,
      title !== undefined ? title : existingBookmark.title,
      description !== undefined ? description : existingBookmark.description,
      category !== undefined ? category : existingBookmark.category,
      tags !== undefined ? tags : existingBookmark.tags
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Bookmark not found for this user'
      });
    }

    const bookmark = await Bookmark.findById(id, user_id);

    return successResponse(
      res,
      200,
      'Bookmark updated successfully',
      bookmark
    );
  } catch (error) {
    next(error);
  }
};


// Delete a Specific User's Bookmark
exports.deleteUserBookmark = async (req, res, next) => {
  try {
    const { user_id, id } = req.params;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const deleted = await Bookmark.delete(id, user_id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Bookmark not found for this user'
      });
    }

    return successResponse(
      res,
      200,
      'Bookmark deleted successfully',
      null
    );
  } catch (error) {
    next(error);
  }
};
