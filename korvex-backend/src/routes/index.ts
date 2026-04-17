import { Router } from "express";
import authRoutes from "./auth.routes";
import projectsRoutes from "./projects.routes";
import exploreRoutes from "./explore.routes";
import assistantRoutes from "./assistant.routes";
import dashboardRoutes from "./dashboard.routes";
import uploadsRoutes from "./uploads.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/projects", projectsRoutes);
router.use("/explore", exploreRoutes);
router.use("/assistant", assistantRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/uploads", uploadsRoutes);

export default router;
