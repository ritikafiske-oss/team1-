const db = require('./src/config/database');

async function testConnection() {
    try {
        const connection = await db.getConnection();

        console.log('Database connected successfully!');

        connection.release();
        await db.end();
    } catch (error) {
        console.log('Database connection failed:', error.message);
    }
}

testConnection();