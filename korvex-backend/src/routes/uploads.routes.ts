import { Router } from "express";
import { uploadsController } from "../controllers/uploads.controller";
import { upload } from "../config/multer";

const router = Router();

router.post("/", upload.single("file"), uploadsController.uploadFile);
router.delete("/:id", uploadsController.deleteFile);

export default router;
