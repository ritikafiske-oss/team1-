
exports.up = async function(knex) {
    const exists = await knex.schema.hasTable('bookmarks');

    if (exists) {
        console.log('Bookmarks table already exists. Skipping creation.');
        return;
    }

    await knex.raw(`
        CREATE TABLE bookmarks (
            id INT NOT NULL AUTO_INCREMENT,
            user_id INT NOT NULL,
            url VARCHAR(2048) NOT NULL,
            title VARCHAR(200),
            description TEXT,
            category VARCHAR(50),
            tags LONGTEXT,
            is_favorite TINYINT(1) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            CONSTRAINT fk_bookmarks_user
            FOREIGN KEY (user_id) REFERENCES users(id)
            ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
};

exports.down = async function(knex) {
    // Keep existing bookmarks table and its data safe.
};
