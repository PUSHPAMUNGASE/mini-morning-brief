import { Router } from "express";
import { getInstruments } from "../controllers/instrumentController";

const router = Router();

router.get("/", getInstruments);

export default router;