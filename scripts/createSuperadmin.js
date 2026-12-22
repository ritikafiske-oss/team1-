
const pool = require('../src/config/database');

async function createSuperadmin() {
    try {
        const email = process.argv[2];

        if (!email) {
            throw new Error('Please provide a registered email address.');
        }

        const [users] = await pool.execute(
            'SELECT id, username, role FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            throw new Error('User not found in database.');
        }

        const user = users[0];

        if (user.role === 'superadmin') {
            console.log('This account is already Super Admin.');
            return;
        }

        await pool.execute(
            "UPDATE users SET role = 'superadmin' WHERE id = ?",
            [user.id]
        );

        console.log('Super Admin created successfully!');
        console.log('Username:', user.username);
        console.log('Email:', email);
        console.log('Role: superadmin');

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

createSuperadmin();
