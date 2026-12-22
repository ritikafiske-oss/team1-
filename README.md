# Notes Management & Bookmark Manager API

A RESTful API built with Node.js, Express, and MySQL for managing personal notes and bookmarks with user authentication.

## Features

- **User Authentication**: Secure registration, login, and JWT-based authentication
- **Notes Management**: Create, read, update, delete, and archive notes with tagging
- **Bookmark Management**: Save, organize, and categorize bookmarks with favorites
- **Search & Filter**: Search notes and bookmarks by content, tags, and categories
- **Pagination**: Efficient data retrieval with pagination support

## Project Structure

```
notes-bookmark-manager/
├── src/
│   ├── config/
│   │   └── database.js          # MySQL connection configuration
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── notesController.js   # Notes CRUD operations
│   │   └── bookmarksController.js # Bookmarks CRUD operations
│   ├── models/
│   │   ├── User.js              # User model
│   │   ├── Note.js              # Note model
│   │   └── Bookmark.js          # Bookmark model
│   ├── routes/
│   │   ├── authRoutes.js        # Authentication routes
│   │   ├── notesRoutes.js       # Notes routes
│   │   └── bookmarksRoutes.js   # Bookmarks routes
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT verification
│   │   ├── validators.js        # Request validation
│   │   └── errorHandler.js      # Global error handler
│   ├── utils/
│   │   ├── jwt.js               # JWT utilities
│   │   └── responseHelper.js    # Standardized responses
│   └── server.js                # Application entry point
├── tests/
│   ├── auth.test.js
│   ├── notes.test.js
│   └── bookmarks.test.js
├── docs/
│   └── API_DOCUMENTATION.md     # Complete API documentation
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Prerequisites

- Node.js (v16 or higher)
- MySQL (v8 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   cd notes-bookmark-manager
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and configure:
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

4. **Set up the database**
   
   Create the database:
   ```sql
   CREATE DATABASE notes_bookmarks_db;
   USE notes_bookmarks_db;
   ```
   
   Run the schema (see `docs/API_DOCUMENTATION.md` for complete SQL):
   ```sql
   -- Users table
   CREATE TABLE users (
     id INT PRIMARY KEY AUTO_INCREMENT,
     username VARCHAR(50) UNIQUE NOT NULL,
     email VARCHAR(100) UNIQUE NOT NULL,
     password_hash VARCHAR(255) NOT NULL,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   );

   -- Notes table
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

   -- Bookmarks table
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

5. **Start the server**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/logout` - Logout user

### Notes
- `POST /api/v1/notes` - Create a note
- `GET /api/v1/notes` - Get all notes (with pagination, search, filters)
- `GET /api/v1/notes/:id` - Get note by ID
- `PUT /api/v1/notes/:id` - Update note
- `PATCH /api/v1/notes/:id/archive` - Archive/unarchive note
- `DELETE /api/v1/notes/:id` - Delete note

### Bookmarks
- `POST /api/v1/bookmarks` - Create a bookmark
- `GET /api/v1/bookmarks` - Get all bookmarks (with pagination, search, filters)
- `GET /api/v1/bookmarks/:id` - Get bookmark by ID
- `PUT /api/v1/bookmarks/:id` - Update bookmark
- `PATCH /api/v1/bookmarks/:id/favorite` - Toggle favorite
- `DELETE /api/v1/bookmarks/:id` - Delete bookmark
- `GET /api/v1/bookmarks/categories` - Get bookmark categories

For complete API documentation with request/response examples, see `docs/API_DOCUMENTATION.md`.

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## Development Scripts

```bash
# Start development server with auto-reload
npm run dev

# Run linter
npm run lint

# Format code
npm run format

# Check for security vulnerabilities
npm audit
```

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Input validation and sanitization
- SQL injection prevention with parameterized queries
- Rate limiting
- CORS configuration
- Security headers with Helmet
- Environment-based configuration

## Technologies Used

- **Node.js** - Runtime environment
- **Express** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Request validation
- **helmet** - Security headers
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment configuration

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT

## Support

For issues and questions, please open an issue on the repository.
