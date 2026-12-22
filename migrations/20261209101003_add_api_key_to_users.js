
exports.up = async function(knex) {
    const exists = await knex.schema.hasColumn('users', 'api_key');

    if (!exists) {
        await knex.schema.alterTable('users', function(table) {
            table.string('api_key', 255).nullable().unique();
        });

        console.log('API key column added successfully.');
    }
};

exports.down = async function(knex) {
    const exists = await knex.schema.hasColumn('users', 'api_key');

    if (exists) {
        await knex.schema.alterTable('users', function(table) {
            table.dropColumn('api_key');
        });
    }
};
