import { Router } from "express";
import { chat } from "@/controllers/assistant.controller";

const router = Router();

router.get("/chat", chat);

export default router;