
exports.up = async function(knex) {
    await knex.schema.createTable('refresh_tokens', function(table) {
        table.increments('id').primary();
       table.integer('user_id').notNullable();
        table.string('token_hash', 255).notNullable().unique();
        table.timestamp('expires_at').notNullable();
        table.boolean('revoked').defaultTo(false);
        table.timestamp('created_at').defaultTo(knex.fn.now());

        table.foreign('user_id')
            .references('id')
            .inTable('users')
            .onDelete('CASCADE');
    });

    console.log('Refresh tokens table created successfully.');
};

exports.down = async function(knex) {
    await knex.schema.dropTableIfExists('refresh_tokens');
};
