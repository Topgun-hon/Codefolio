import { Router } from "express";
import { assistantController } from "../controllers/assistant.controller";

const router = Router();

router.post("/chat", assistantController.chat);
router.get("/history", assistantController.getHistory);

export default router;
