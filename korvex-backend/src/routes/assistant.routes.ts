import { Router } from "express";
import { chat } from "@/controllers/assistant.controller";

const router = Router();

// POST — because we read userId and message from req.body
router.post("/chat", chat);

export default router;