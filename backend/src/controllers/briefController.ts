import { Request, Response } from "express";
import { generateBrief } from "../services/briefService";
import { MESSAGES } from "../constants/messages";

export const getBrief = async (req: Request, res: Response) => {
    try {
        const date = req.query.date as string;

        if (!date) {
            return res.status(400).json({
                message: MESSAGES.ERROR.DATE_REQUIRED
            });
        }

        const isValidDate =
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            !isNaN(Date.parse(date)) &&
            new Date(`${date}T00:00:00.000Z`).toISOString().slice(0, 10) === date;

        if (!isValidDate) {
            return res.status(400).json({
                message: MESSAGES.ERROR.INVALID_DATE
            });
        }

        const brief = await generateBrief(date);

        return res.status(200).json(brief);

    } catch (error) {
        console.error("Brief API error:", error);

        if (
            error instanceof Error &&
            error.message === MESSAGES.ERROR.NO_DATA_FOR_DATE
        ) {
            return res.status(404).json({
                message: MESSAGES.ERROR.NO_DATA_FOR_DATE
            });
        }

        return res.status(500).json({
            message: MESSAGES.ERROR.BRIEF_FAILED
        });
    }
};