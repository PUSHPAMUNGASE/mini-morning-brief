import { Router } from "express";
import { getLatestMarketDate } from "../controllers/marketController";

const router = Router();

router.get("/latest-date", getLatestMarketDate);

export default router;