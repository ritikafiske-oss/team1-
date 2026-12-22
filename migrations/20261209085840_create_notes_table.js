
exports.up = async function (knex) {

    // Check whether notes table already exists
    const exists = await knex.schema.hasTable('notes');

    if (exists) {
        console.log('Notes table already exists. Skipping creation.');
        return;
    }

    // Create notes table
    await knex.raw(`
        CREATE TABLE notes (
            id INT NOT NULL AUTO_INCREMENT,
            user_id INT NOT NULL,
            title VARCHAR(200) NOT NULL,
            content TEXT,
            tags LONGTEXT,
            is_archived TINYINT(1) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                ON UPDATE CURRENT_TIMESTAMP,

            PRIMARY KEY (id),

            CONSTRAINT fk_notes_user
            FOREIGN KEY (user_id) REFERENCES users(id)
            ON DELETE CASCADE
        ) ENGINE=InnoDB
        DEFAULT CHARSET=utf8mb4;
    `);

    console.log('Notes table created successfully.');
};

exports.down = async function (knex) {
    // Intentionally do not drop the existing notes table.
};
