
const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const path = require('path');

// Logs folder location
const logDirectory = path.join(__dirname, '../../logs');

// Format login details line by line
const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message, ...details }) => {
        return `
----------------------------------------
Date & Time:    ${timestamp}
Level:          ${level.toUpperCase()}
Message:        ${message}

User ID:        ${details.userId || 'N/A'}
Username:       ${details.username || 'N/A'}
Email:          ${details.email || 'N/A'}

Login Status:   ${details.loginStatus || 'N/A'}
IP Address:     ${details.ipAddress || 'N/A'}
API Endpoint:   ${details.endpoint || 'N/A'}
HTTP Method:    ${details.method || 'N/A'}
Status Code:    ${details.statusCode || 'N/A'}
User Agent:     ${details.userAgent || 'N/A'}
----------------------------------------`;
    })
);

// Create logger
const logger = winston.createLogger({
    level: 'info',
    format: logFormat,

    transports: [
        // Create a separate log file every day
        new DailyRotateFile({
            filename: path.join(logDirectory, 'login-%DATE%.log'),
            datePattern: 'YYYY-MM-DD',
            maxSize: '20m',
            maxFiles: '7d'
        }),

        // Display logs in terminal
        new winston.transports.Console({
            format: winston.format.simple()
        })
    ]
});

module.exports = logger;
