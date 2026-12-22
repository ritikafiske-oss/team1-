
const pool = require('../config/database');

// Convert tags into an array safely
const parseTags = (tags) => {
  if (Array.isArray(tags)) {
    return tags;
  }

  if (typeof tags === 'string') {
    try {
      const parsed = JSON.parse(tags);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  return [];
};

class Bookmark {
  // Create Bookmark
  static async create(userId, url, title, description, category, tags) {
    const [result] = await pool.execute(
      `INSERT INTO bookmarks
      (user_id, url, title, description, category, tags)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        url,
        title || null,
        description || null,
        category || null,
        JSON.stringify(tags || [])
      ]
    );

    return result.insertId;
  }

  // Get Bookmark by ID
  static async findById(id, userId, isSuperAdmin = false) {
    const query = isSuperAdmin
      ? 'SELECT * FROM bookmarks WHERE id = ?'
      : 'SELECT * FROM bookmarks WHERE id = ? AND user_id = ?';

    const params = isSuperAdmin ? [id] : [id, userId];
    const [rows] = await pool.execute(query, params);

    if (rows[0]) {
      rows[0].tags = parseTags(rows[0].tags);
      rows[0].is_favorite = Boolean(rows[0].is_favorite);
    }

    return rows[0];
  }

  // Get All Bookmarks
  static async findAll(userId, isSuperAdmin = false) {
    const query = isSuperAdmin
      ? 'SELECT * FROM bookmarks ORDER BY created_at DESC'
      : 'SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC';

    const params = isSuperAdmin ? [] : [userId];
    const [rows] = await pool.execute(query, params);

    return rows.map(bookmark => {
      bookmark.tags = parseTags(bookmark.tags);
      bookmark.is_favorite = Boolean(bookmark.is_favorite);
      return bookmark;
    });
  }

  // Update Bookmark
  static async update(
    id, userId, url, title, description, category, tags, isSuperAdmin = false
  ) {
    const query = isSuperAdmin
      ? `UPDATE bookmarks SET url = ?, title = ?, description = ?,
         category = ?, tags = ? WHERE id = ?`
      : `UPDATE bookmarks SET url = ?, title = ?, description = ?,
         category = ?, tags = ? WHERE id = ? AND user_id = ?`;

    const params = isSuperAdmin
      ? [url, title, description, category, JSON.stringify(tags || []), id]
      : [url, title, description, category, JSON.stringify(tags || []), id, userId];

    const [result] = await pool.execute(query, params);
    return result.affectedRows;
  }

  // Delete Bookmark
  static async delete(id, userId, isSuperAdmin = false) {
    const query = isSuperAdmin
      ? 'DELETE FROM bookmarks WHERE id = ?'
      : 'DELETE FROM bookmarks WHERE id = ? AND user_id = ?';

    const params = isSuperAdmin ? [id] : [id, userId];
    const [result] = await pool.execute(query, params);

    return result.affectedRows;
  }
}

module.exports = Bookmark;