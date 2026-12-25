import { Request, Response } from "express";
import { pool } from "../config/database";

export const getInstruments = async (
    req: Request,
    res: Response
) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                symbol,
                name,
                sector
            FROM instruments
            ORDER BY symbol
        `);

        return res.status(200).json(result.rows);

    } catch (error) {
        console.error("Get instruments error:", error);

        return res.status(500).json({
            message: "Unable to fetch instruments"
        });
    }
};