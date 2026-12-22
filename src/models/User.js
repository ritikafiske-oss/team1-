const crypto = require('crypto');
const { generateToken, generateRefreshToken } = require('../utils/jwt');
const pool = require('../config/database');
const bcrypt = require('bcryptjs');


class User {
  
static async create(username, email, password, role = 'user') {
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, role]
    );

    return result.insertId;
}


  static async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async findAll() {
    const [rows] = await pool.execute(
        'SELECT id, username, email, role, created_at FROM users'
    );
    return rows;
}

  static async findByApiKey(apiKey) {
    const [rows] = await pool.execute(
        'SELECT id, username, email, role FROM users WHERE api_key = ?',
        [apiKey]
    );
    return rows[0];
}

static async updateApiKey(userId, apiKey) {
    await pool.execute(
        'UPDATE users SET api_key = ? WHERE id = ?',
        [apiKey, userId]
    );
}

// Update User
static async update(userId, username, email) {
    const [result] = await pool.execute(
        'UPDATE users SET username = ?, email = ? WHERE id = ?',
        [username, email, userId]
    );

    return result.affectedRows;
}

  static async comparePassword(password, hashedPassword) {
    return bcrypt.compare(password, hashedPassword);
  }

  // Delete User
static async delete(userId) {
    const [result] = await pool.execute(
        'DELETE FROM users WHERE id = ?',
        [userId]
    );

    return result.affectedRows;
}


  // Save Refresh Token
  static async saveRefreshToken(userId, tokenHash, expiresAt) {
    await pool.execute(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
      [userId, tokenHash, expiresAt]
    );
  }

  // Find Refresh Token
  static async findRefreshToken(tokenHash) {
    const [rows] = await pool.execute(
      'SELECT * FROM refresh_tokens WHERE token_hash = ? AND revoked = 0 AND expires_at > NOW()',
      [tokenHash]
    );
    return rows[0];
  }

  // Revoke Refresh Token
  static async revokeRefreshToken(tokenHash) {
    await pool.execute(
      'UPDATE refresh_tokens SET revoked = 1 WHERE token_hash = ?',
      [tokenHash]
    );
  }

}

module.exports = User;