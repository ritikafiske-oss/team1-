# Notes Management & Bookmark Manager API Documentation

## Overview
RESTful API for managing notes and bookmarks with user authentication, built with Node.js, Express, and MySQL.

## Base URL
```
http://localhost:3000/api/v1
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Notes Table
```sql
CREATE TABLE notes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  content TEXT,
  tags JSON,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);
```

### Bookmarks Table
```sql
CREATE TABLE bookmarks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  url VARCHAR(2048) NOT NULL,
  title VARCHAR(200),
  description TEXT,
  category VARCHAR(50),
  tags JSON,
  is_favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_category (category)
);
```

---

## Authentication APIs

### 1. Register User
**POST** `/auth/register`

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

**Validation:**
- Username: 3-50 characters, alphanumeric and underscores
- Email: Valid email format
- Password: Minimum 8 characters, at least one uppercase, one lowercase, one number

---

### 2. Login User
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com"
    }
  }
}
```

---

### 3. Logout User
**POST** `/auth/logout`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Notes APIs

### 4. Create Note
**POST** `/notes`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Meeting Notes",
  "content": "Discussed Q1 goals and project timeline",
  "tags": ["work", "meeting", "2024"]
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Note created successfully",
  "data": {
    "id": 1,
    "user_id": 1,
    "title": "Meeting Notes",
    "content": "Discussed Q1 goals and project timeline",
    "tags": ["work", "meeting", "2024"],
    "is_archived": false,
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### 5. Get All Notes
**GET** `/notes`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search in title and content
- `tags` (optional): Filter by tags (comma-separated)
- `archived` (optional): true/false (default: false)

**Example:**
```
GET /notes?page=1&limit=10&search=meeting&tags=work,2024
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "notes": [
      {
        "id": 1,
        "title": "Meeting Notes",
        "content": "Discussed Q1 goals and project timeline",
        "tags": ["work", "meeting", "2024"],
        "is_archived": false,
        "created_at": "2024-01-15T10:30:00.000Z",
        "updated_at": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

---

### 6. Get Note by ID
**GET** `/notes/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Meeting Notes",
    "content": "Discussed Q1 goals and project timeline",
    "tags": ["work", "meeting", "2024"],
    "is_archived": false,
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### 7. Update Note
**PUT** `/notes/:id`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Updated Meeting Notes",
  "content": "Discussed Q1 goals, project timeline, and budget",
  "tags": ["work", "meeting", "2024", "budget"]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Note updated successfully",
  "data": {
    "id": 1,
    "title": "Updated Meeting Notes",
    "content": "Discussed Q1 goals, project timeline, and budget",
    "tags": ["work", "meeting", "2024", "budget"],
    "is_archived": false,
    "updated_at": "2024-01-15T11:00:00.000Z"
  }
}
```

---

### 8. Archive/Unarchive Note
**PATCH** `/notes/:id/archive`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "is_archived": true
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Note archived successfully",
  "data": {
    "id": 1,
    "is_archived": true
  }
}
```

---

### 9. Delete Note
**DELETE** `/notes/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Note deleted successfully"
}
```

---

## Bookmarks APIs

### 10. Create Bookmark
**POST** `/bookmarks`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "url": "https://nodejs.org/docs",
  "title": "Node.js Documentation",
  "description": "Official Node.js API documentation",
  "category": "development",
  "tags": ["nodejs", "docs", "javascript"],
  "is_favorite": false
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Bookmark created successfully",
  "data": {
    "id": 1,
    "user_id": 1,
    "url": "https://nodejs.org/docs",
    "title": "Node.js Documentation",
    "description": "Official Node.js API documentation",
    "category": "development",
    "tags": ["nodejs", "docs", "javascript"],
    "is_favorite": false,
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### 11. Get All Bookmarks
**GET** `/bookmarks`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search in title, description, and URL
- `category` (optional): Filter by category
- `tags` (optional): Filter by tags (comma-separated)
- `favorite` (optional): true/false

**Example:**
```
GET /bookmarks?page=1&limit=10&category=development&favorite=true
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "bookmarks": [
      {
        "id": 1,
        "url": "https://nodejs.org/docs",
        "title": "Node.js Documentation",
        "description": "Official Node.js API documentation",
        "category": "development",
        "tags": ["nodejs", "docs", "javascript"],
        "is_favorite": false,
        "created_at": "2024-01-15T10:30:00.000Z",
        "updated_at": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

---

### 12. Get Bookmark by ID
**GET** `/bookmarks/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "url": "https://nodejs.org/docs",
    "title": "Node.js Documentation",
    "description": "Official Node.js API documentation",
    "category": "development",
    "tags": ["nodejs", "docs", "javascript"],
    "is_favorite": false,
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### 13. Update Bookmark
**PUT** `/bookmarks/:id`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Node.js Official Documentation",
  "description": "Complete Node.js API reference",
  "category": "reference",
  "tags": ["nodejs", "docs", "javascript", "api"]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Bookmark updated successfully",
  "data": {
    "id": 1,
    "url": "https://nodejs.org/docs",
    "title": "Node.js Official Documentation",
    "description": "Complete Node.js API reference",
    "category": "reference",
    "tags": ["nodejs", "docs", "javascript", "api"],
    "is_favorite": false,
    "updated_at": "2024-01-15T11:00:00.000Z"
  }
}
```

---

### 14. Toggle Favorite
**PATCH** `/bookmarks/:id/favorite`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "is_favorite": true
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Bookmark favorite status updated",
  "data": {
    "id": 1,
    "is_favorite": true
  }
}
```

---

### 15. Delete Bookmark
**DELETE** `/bookmarks/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Bookmark deleted successfully"
}
```

---

### 16. Get Bookmark Categories
**GET** `/bookmarks/categories`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "categories": [
      { "category": "development", "count": 15 },
      { "category": "design", "count": 8 },
      { "category": "reference", "count": 12 }
    ]
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "Validation error",
  "details": {
    "email": "Invalid email format",
    "password": "Password must be at least 8 characters"
  }
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Unauthorized",
  "message": "Invalid or expired token"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Not found",
  "message": "Note with ID 123 not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error",
  "message": "An unexpected error occurred"
}
```

---

## Implementation Notes

### Authentication
- Use JWT (JSON Web Tokens) for authentication
- Token expiry: 24 hours
- Store hashed passwords using bcrypt (salt rounds: 10)

### Middleware
- **authMiddleware**: Verify JWT token and attach user to request
- **validateRequest**: Validate request body using express-validator
- **errorHandler**: Global error handler for consistent error responses

### Security
- Implement rate limiting (express-rate-limit)
- Use helmet for security headers
- Sanitize inputs to prevent SQL injection
- Use parameterized queries with mysql2
- Enable CORS with appropriate origins

### Environment Variables
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=notes_bookmarks_db
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=24h
NODE_ENV=development
```

### Dependencies
```json
{
  "express": "^4.18.2",
  "mysql2": "^3.6.0",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "express-validator": "^7.0.1",
  "dotenv": "^16.3.1",
  "cors": "^2.8.5",
  "helmet": "^7.1.0",
  "express-rate-limit": "^7.1.5"
}
```

### Testing
- Use Jest for unit tests
- Use Supertest for API endpoint tests
- Aim for 80%+ code coverage
