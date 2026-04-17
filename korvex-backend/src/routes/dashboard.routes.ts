import { Router } from "express";
import { dashboardController } from "../controllers/dashboard.controller";

const router = Router();

router.get("/", dashboardController.getDashboard);
router.get("/analytics", dashboardController.getAnalytics);

export default router;
