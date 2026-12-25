
exports.up = (pgm) => {
    pgm.createTable("stock_prices", {
        id: {
            type: "BIGSERIAL",
            primaryKey: true
        },

        instrument_id: {
            type: "INTEGER",
            notNull: true,
            references: "instruments",
            onDelete: "CASCADE"
        },

        date: {
            type: "DATE",
            notNull: true
        },

        open: {
            type: "NUMERIC(12,2)",
            notNull: true
        },

        high: {
            type: "NUMERIC(12,2)",
            notNull: true
        },

        low: {
            type: "NUMERIC(12,2)",
            notNull: true
        },

        close: {
            type: "NUMERIC(12,2)",
            notNull: true
        },

        volume: {
            type: "BIGINT",
            notNull: true
        }
    });

    pgm.addConstraint(
        "stock_prices",
        "stock_prices_instrument_date_unique",
        {
            unique: ["instrument_id", "date"]
        }
    );
};

exports.down = (pgm) => {
    pgm.dropTable("stock_prices");
};
