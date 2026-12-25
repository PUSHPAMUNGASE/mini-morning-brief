import { Request, Response } from "express";
import { pool } from "../config/database";
import { MESSAGES } from "../constants/messages";

export const getWatchlist = async (
    req: Request,
    res: Response
) => {
    try {
        const result = await pool.query(`
            SELECT
                i.id,
                i.symbol,
                i.name,
                i.sector,
                w.created_at
            FROM watchlist w
            JOIN instruments i
                ON w.instrument_id = i.id
            ORDER BY i.symbol
        `);

        return res.status(200).json(result.rows);

    } catch (error) {
        console.error("Get watchlist error:", error);

        return res.status(500).json({
            message: MESSAGES.ERROR.WATCHLIST_FETCH_FAILED
        });
    }
};



export const addToWatchlist = async (
    req: Request,
    res: Response
) => {
    try {
        const symbol = req.body.symbol?.trim().toUpperCase();

        if (!symbol) {
            return res.status(400).json({
                message: MESSAGES.ERROR.STOCK_SYMBOL_REQUIRED
            });
        }

        const instrument = await pool.query(
            `SELECT id FROM instruments WHERE symbol = $1`,
            [symbol]
        );

        if (instrument.rows.length === 0) {
            return res.status(404).json({
                message: MESSAGES.ERROR.STOCK_NOT_FOUND
            });
        }

        await pool.query(
            `
            INSERT INTO watchlist (instrument_id)
            VALUES ($1)
            ON CONFLICT (instrument_id) DO NOTHING
            `,
            [instrument.rows[0].id]
        );

        return res.status(200).json({
            message: `${symbol} added to watchlist`
        });

    } catch (error) {
        console.error("Add to watchlist error:", error);

        return res.status(500).json({
            message: MESSAGES.ERROR.WATCHLIST_ADD_FAILED
        });
    }
};

export const removeFromWatchlist = async (
    req: Request,
    res: Response
) => {
    try {
        const symbol = String(req.params.symbol).toUpperCase();

        const result = await pool.query(
            `
            DELETE FROM watchlist w
            USING instruments i
            WHERE w.instrument_id = i.id
              AND i.symbol = $1
            RETURNING i.symbol
            `,
            [symbol]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: MESSAGES.ERROR.STOCK_NOT_IN_WATCHLIST
            });
        }

        return res.status(200).json({
            message: `${symbol} removed from watchlist`
        });

    } catch (error) {
        console.error("Remove from watchlist error:", error);

        return res.status(500).json({
            message: MESSAGES.ERROR.WATCHLIST_REMOVE_FAILED
        });
    }
};