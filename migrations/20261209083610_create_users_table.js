
exports.up = async function(knex) {
    const exists = await knex.schema.hasTable('users');

    if (exists) {
        console.log('Users table already exists. Skipping creation.');
        return;
    }

    await knex.schema.createTable('users', function(table) {
        table.increments('id').primary();
        table.string('username', 50).notNullable().unique();
        table.string('email', 100).notNullable().unique();
        table.string('password_hash', 255).notNullable();
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(
            knex.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
        );
    });

    console.log('Users table created successfully.');
};

exports.down = async function(knex) {
    // Do not delete the existing users table.
};
