const pool = require('../src/config/database');
const { generateApiKey } = require('../src/utils/apiKey');

async function assignApiKey() {
    try {
        const email = 'tejaswini@example.com';

        const [users] = await pool.execute(
            'SELECT id, role, api_key FROM users WHERE email = ?',
            [email]
        );

        if (!users.length || users[0].role !== 'superadmin') {
            throw new Error('Super Admin not found.');
        }

        if (users[0].api_key) {
            console.log('Super Admin already has an API key.');
            return;
        }

        const apiKey = generateApiKey();

        await pool.execute(
            'UPDATE users SET api_key = ? WHERE id = ?',
            [apiKey, users[0].id]
        );

        console.log('API key assigned successfully!');
        console.log('API Key:', apiKey);

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

assignApiKey();