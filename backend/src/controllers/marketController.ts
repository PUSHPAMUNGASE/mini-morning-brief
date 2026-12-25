
import { Request, Response } from "express";
import { pool } from "../config/database";

export const getLatestMarketDate = async (
    req: Request,
    res: Response
) => {
    try {
        const result = await pool.query(`
            SELECT MAX(date)::text AS latest_date
            FROM stock_prices
        `);

        return res.status(200).json({
            latestDate: result.rows[0].latest_date
        });

    } catch (error) {
        console.error("Latest market date error:", error);

        return res.status(500).json({
            message: "Unable to fetch latest market date"
        });
    }
};
