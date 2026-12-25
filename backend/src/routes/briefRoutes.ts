import { Router } from "express";
import { getBrief } from "../controllers/briefController";

const router = Router();

router.get("/", getBrief);

export default router;