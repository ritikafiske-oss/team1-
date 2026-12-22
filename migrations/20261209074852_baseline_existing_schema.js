/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
    // Baseline migration - existing tables are already created.
};

exports.down = async function(knex) {
    // No database changes to undo.
};