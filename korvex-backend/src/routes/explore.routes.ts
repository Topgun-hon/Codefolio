import { Router } from "express";
import * as exploreController from '@/controllers/explore.controller'

const router = Router();

router.get("/search", exploreController.search);
router.get("/tranding", exploreController.trending);
router.get("/recommend", exploreController.recommended)

export default router;
