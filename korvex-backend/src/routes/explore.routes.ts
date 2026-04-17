import { Router } from "express";
import { exploreController } from "../controllers/explore.controller";

const router = Router();

router.get("/", exploreController.getExplore);
router.get("/search", exploreController.searchProjects);

export default router;
