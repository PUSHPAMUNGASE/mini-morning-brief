
exports.up = (pgm) => {
    pgm.createTable("instruments", {
        id: {
            type: "SERIAL",
            primaryKey: true
        },
        symbol: {
            type: "VARCHAR(20)",
            notNull: true,
            unique: true
        },
        name: {
            type: "VARCHAR(150)",
            notNull: true
        },
        sector: {
            type: "VARCHAR(100)",
            notNull: true
        }
    });
};

exports.down = (pgm) => {
    pgm.dropTable("instruments");
};
