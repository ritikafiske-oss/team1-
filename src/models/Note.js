
const pool = require('../config/database');

class Note {
  // Create Note
  static async create(userId, title, content, tags) {
    const [result] = await pool.execute(
      'INSERT INTO notes (user_id, title, content, tags) VALUES (?, ?, ?, ?)',
      [userId, title, content, JSON.stringify(tags || [])]
    );

    return result.insertId;
  }

  // Get Note by ID
  static async findById(id, userId, isSuperAdmin = false) {
    const query = isSuperAdmin
      ? 'SELECT * FROM notes WHERE id = ?'
      : 'SELECT * FROM notes WHERE id = ? AND user_id = ?';

    const params = isSuperAdmin ? [id] : [id, userId];

    const [rows] = await pool.execute(query, params);

    if (rows[0]) {
      const tags = rows[0].tags;

      if (Array.isArray(tags)) {
        rows[0].tags = tags;
      } else if (typeof tags === 'string') {
        try {
          rows[0].tags = JSON.parse(tags);
        } catch (error) {
          rows[0].tags = tags.split(',').map(tag => tag.trim());
        }
      } else {
        rows[0].tags = [];
      }

      rows[0].is_archived = Boolean(rows[0].is_archived);
    }

    return rows[0];
  }


  // Get All Notes
  static async findAll(userId, isSuperAdmin = false) {
    const query = isSuperAdmin
      ? 'SELECT * FROM notes ORDER BY created_at DESC'
      : 'SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC';

    const params = isSuperAdmin ? [] : [userId];

    const [rows] = await pool.execute(query, params);

    return rows.map(note => {
      try {
        note.tags = typeof note.tags === 'string'
          ? JSON.parse(note.tags)
          : (note.tags || []);
      } catch (error) {
        note.tags = [];
      }

      note.is_archived = Boolean(note.is_archived);
      return note;
    });
  }


  // Update Note
  static async update(id, userId, title, content, tags, isSuperAdmin = false) {
    const query = isSuperAdmin
      ? 'UPDATE notes SET title = ?, content = ?, tags = ? WHERE id = ?'
      : 'UPDATE notes SET title = ?, content = ?, tags = ? WHERE id = ? AND user_id = ?';

    const params = isSuperAdmin
      ? [title, content, JSON.stringify(tags || []), id]
      : [title, content, JSON.stringify(tags || []), id, userId];

    const [result] = await pool.execute(query, params);

    return result.affectedRows;
  }


  // Delete Note
  static async delete(id, userId, isSuperAdmin = false) {
    const query = isSuperAdmin
      ? 'DELETE FROM notes WHERE id = ?'
      : 'DELETE FROM notes WHERE id = ? AND user_id = ?';

    const params = isSuperAdmin ? [id] : [id, userId];

    const [result] = await pool.execute(query, params);

    return result.affectedRows;
  }


}

module.exports = Note;
