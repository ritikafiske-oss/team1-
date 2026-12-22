
exports.up = async function(knex) {
    const exists = await knex.schema.hasColumn('users', 'role');

    if (!exists) {
        await knex.schema.alterTable('users', function(table) {
            table.string('role', 20).notNullable().defaultTo('user');
        });

        console.log('Role column added successfully.');
    } else {
        console.log('Role column already exists.');
    }
};

exports.down = async function(knex) {
    const exists = await knex.schema.hasColumn('users', 'role');

    if (exists) {
        await knex.schema.alterTable('users', function(table) {
            table.dropColumn('role');
        });
    }
};
