# Notes & Bookmark Manager - Implementation Guide

## Step-by-Step Implementation

### Phase 1: Project Setup

#### 1.1 Initialize Project
```bash
cd notes-bookmark-manager
npm install
cp .env.example .env
```

#### 1.2 Database Setup
Create the MySQL database and tables using the schema in `API_DOCUMENTATION.md`.

---

### Phase 2: Database Configuration

#### 2.1 Create `src/config/database.js`
```javascript
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
```

---

### Phase 3: Utilities

#### 3.1 Create `src/utils/jwt.js`
```javascript
const jwt = require('jsonwebtoken');

exports.generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

exports.verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
```

#### 3.2 Create `src/utils/responseHelper.js`
```javascript
exports.successResponse = (res, statusCode, message, data = null) => {
  const response = { success: true, message };
  if (data) response.data = data;
  return res.status(statusCode).json(response);
};

exports.errorResponse = (res, statusCode, error, details = null) => {
  const response = { success: false, error };
  if (details) response.details = details;
  return res.status(statusCode).json(response);
};
```

---

### Phase 4: Middleware

#### 4.1 Create `src/middleware/authMiddleware.js`
```javascript
const { verifyToken } = require('../utils/jwt');
const { errorResponse } = require('../utils/responseHelper');

exports.authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return errorResponse(res, 401, 'Unauthorized', 'No token provided');
      
    }

    const decoded = verifyToken(token);
    req.userId = decoded.id;
    next();
  } catch (error) {
    return errorResponse(res, 401, 'Unauthorized', 'Invalid or expired token');
  }
};
```

#### 4.2 Create `src/middleware/validators.js`
```javascript
const { body, validationResult } = require('express-validator');
const { errorResponse } = require('../utils/responseHelper');

exports.validateRegister = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username must be 3-50 alphanumeric characters'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email format'),
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must be at least 8 characters with uppercase, lowercase, and number'),
];

exports.validateLogin = [
  body('email').isEmail().withMessage('Invalid email'),
  body('password').notEmpty().withMessage('Password required'),
];

exports.validateNote = [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title required (max 200 chars)'),
  body('content').optional().trim(),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
];

exports.validateBookmark = [
  body('url').isURL().withMessage('Invalid URL format'),
  body('title').optional().trim().isLength({ max: 200 }),
  body('description').optional().trim(),
  body('category').optional().trim().isLength({ max: 50 }),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
];

exports.handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = {};
    errors.array().forEach(err => {
      formattedErrors[err.path] = err.msg;
    });
    return errorResponse(res, 400, 'Validation error', formattedErrors);
  }
  next();
};
```

#### 4.3 Create `src/middleware/errorHandler.js`
```javascript
const { errorResponse } = require('../utils/responseHelper');

exports.errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  if (err.code === 'ER_DUP_ENTRY') {
    return errorResponse(res, 400, 'Duplicate entry', 'Resource already exists');
  }
  
  return errorResponse(res, 500, 'Internal server error', 'An unexpected error occurred');
};
```

---

### Phase 5: Models

#### 5.1 Create `src/models/User.js`
```javascript
const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create(username, email, password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, hashedPassword]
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

  static async comparePassword(password, hashedPassword) {
    return bcrypt.compare(password, hashedPassword);
  }
}

module.exports = User;
```

#### 5.2 Create `src/models/Note.js`
```javascript
const pool = require('../config/database');

class Note {
  static async create(userId, title, content, tags) {
    const [result] = await pool.execute(
      'INSERT INTO notes (user_id, title, content, tags) VALUES (?, ?, ?, ?)',
      [userId, title, content, JSON.stringify(tags || [])]
    );
    return result.insertId;
  }

  static async findByUserId(userId, options = {}) {
    const { page = 1, limit = 10, search = '', tags = [], archived = false } = options;
    const offset = (page - 1) * limit;
    
    let query = 'SELECT * FROM notes WHERE user_id = ? AND is_archived = ?';
    let params = [userId, archived];
    
    if (search) {
      query += ' AND (title LIKE ? OR content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    const [rows] = await pool.execute(query, params);
    
    // Parse JSON tags
    rows.forEach(row => {
      row.tags = JSON.parse(row.tags || '[]');
    });
    
    // Get total count
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM notes WHERE user_id = ? AND is_archived = ?',
      [userId, archived]
    );
    
    return {
      notes: rows,
      total: countResult[0].total
    };
  }

  static async findById(id, userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM notes WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    if (rows[0]) {
      rows[0].tags = JSON.parse(rows[0].tags || '[]');
    }
    return rows[0];
  }

  static async update(id, userId, updates) {
    const { title, content, tags } = updates;
    const [result] = await pool.execute(
      'UPDATE notes SET title = ?, content = ?, tags = ? WHERE id = ? AND user_id = ?',
      [title, content, JSON.stringify(tags || []), id, userId]
    );
    return result.affectedRows > 0;
  }

  static async archive(id, userId, isArchived) {
    const [result] = await pool.execute(
      'UPDATE notes SET is_archived = ? WHERE id = ? AND user_id = ?',
      [isArchived, id, userId]
    );
    return result.affectedRows > 0;
  }

  static async delete(id, userId) {
    const [result] = await pool.execute(
      'DELETE FROM notes WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Note;
```

#### 5.3 Create `src/models/Bookmark.js`
```javascript
const pool = require('../config/database');

class Bookmark {
  static async create(userId, url, title, description, category, tags, isFavorite) {
    const [result] = await pool.execute(
      'INSERT INTO bookmarks (user_id, url, title, description, category, tags, is_favorite) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, url, title, description, category, JSON.stringify(tags || []), isFavorite || false]
    );
    return result.insertId;
  }

  static async findByUserId(userId, options = {}) {
    const { page = 1, limit = 10, search = '', category = '', favorite = null } = options;
    const offset = (page - 1) * limit;
    
    let query = 'SELECT * FROM bookmarks WHERE user_id = ?';
    let params = [userId];
    
    if (search) {
      query += ' AND (title LIKE ? OR url LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    
    if (favorite !== null) {
      query += ' AND is_favorite = ?';
      params.push(favorite);
    }
    
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    const [rows] = await pool.execute(query, params);
    
    rows.forEach(row => {
      row.tags = JSON.parse(row.tags || '[]');
    });
    
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM bookmarks WHERE user_id = ?',
      [userId]
    );
    
    return {
      bookmarks: rows,
      total: countResult[0].total
    };
  }

  static async findById(id, userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM bookmarks WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    if (rows[0]) {
      rows[0].tags = JSON.parse(rows[0].tags || '[]');
    }
    return rows[0];
  }

  static async update(id, userId, updates) {
    const { title, description, category, tags } = updates;
    const [result] = await pool.execute(
      'UPDATE bookmarks SET title = ?, description = ?, category = ?, tags = ? WHERE id = ? AND user_id = ?',
      [title, description, category, JSON.stringify(tags || []), id, userId]
    );
    return result.affectedRows > 0;
  }

  static async toggleFavorite(id, userId, isFavorite) {
    const [result] = await pool.execute(
      'UPDATE bookmarks SET is_favorite = ? WHERE id = ? AND user_id = ?',
      [isFavorite, id, userId]
    );
    return result.affectedRows > 0;
  }

  static async delete(id, userId) {
    const [result] = await pool.execute(
      'DELETE FROM bookmarks WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  static async getCategories(userId) {
    const [rows] = await pool.execute(
      'SELECT category, COUNT(*) as count FROM bookmarks WHERE user_id = ? AND category IS NOT NULL GROUP BY category',
      [userId]
    );
    return rows;
  }
}

module.exports = Bookmark;
```

---

### Phase 6: Controllers

Create controllers for:
- `src/controllers/authController.js` - Register, login, logout
- `src/controllers/notesController.js` - CRUD operations for notes
- `src/controllers/bookmarksController.js` - CRUD operations for bookmarks

**Note**: Implementation follows the models and applies validation, error handling, and response formatting.

---

### Phase 7: Routes

Create route files that connect endpoints to controllers with appropriate middleware.

---

### Phase 8: Server Setup

#### 8.1 Create `src/server.js`
```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const notesRoutes = require('./routes/notesRoutes');
const bookmarksRoutes = require('./routes/bookmarksRoutes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100
});
app.use(limiter);

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/notes', notesRoutes);
app.use('/api/v1/bookmarks', bookmarksRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
```

---

### Phase 9: Testing

Create test files in `tests/` directory for:
- Authentication endpoints
- Notes CRUD operations
- Bookmarks CRUD operations

Run tests with: `npm test`

---

### Phase 10: Deployment

1. Set production environment variables
2. Enable SSL/TLS
3. Set up database backups
4. Configure monitoring and logging
5. Deploy to hosting platform (AWS, Heroku, DigitalOcean, etc.)

---

## Implementation Checklist

- [ ] Project initialization and dependency installation
- [ ] Database setup and schema creation
- [ ] Environment configuration
- [ ] Database connection configuration
- [ ] JWT utilities implementation
- [ ] Authentication middleware
- [ ] Validation middleware
- [ ] Error handler middleware
- [ ] User model
- [ ] Note model
- [ ] Bookmark model
- [ ] Auth controller
- [ ] Notes controller
- [ ] Bookmarks controller
- [ ] Auth routes
- [ ] Notes routes
- [ ] Bookmarks routes
- [ ] Server setup
- [ ] Testing setup
- [ ] API documentation review
- [ ] Security review
- [ ] Performance optimization
- [ ] Deployment preparation

## Best Practices

1. **Security**: Always hash passwords, validate inputs, use prepared statements
2. **Error Handling**: Provide meaningful error messages without exposing sensitive data
3. **Code Organization**: Keep controllers thin, models fat
4. **Testing**: Aim for high code coverage
5. **Documentation**: Keep API docs updated
6. **Performance**: Use database indexes, implement caching where appropriate
7. **Logging**: Log errors and important events
8. **Environment**: Never commit .env files

## Common Issues & Solutions

### Database Connection Issues
- Verify MySQL is running
- Check credentials in .env
- Ensure database exists

### JWT Token Errors
- Verify JWT_SECRET is set
- Check token expiration
- Ensure proper Authorization header format

### CORS Errors
- Configure CORS_ORIGIN in .env
- Verify origin in CORS middleware

### Validation Failures
- Check request body format
- Ensure required fields are present
- Verify data types match schema
