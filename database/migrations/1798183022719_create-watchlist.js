exports.up = (pgm) => {
    pgm.createTable("watchlist", {
        id: {
            type: "SERIAL",
            primaryKey: true
        },
        instrument_id: {
            type: "INTEGER",
            notNull: true,
            references: "instruments",
            onDelete: "CASCADE",
            unique: true
        },
        created_at: {
            type: "TIMESTAMPTZ",
            notNull: true,
            default: pgm.func("CURRENT_TIMESTAMP")
        }
    });
};

exports.down = (pgm) => {
    pgm.dropTable("watchlist");
};