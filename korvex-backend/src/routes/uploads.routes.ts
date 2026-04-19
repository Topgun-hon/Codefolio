import { Router } from "express";
import { upload } from "@/middleware/upload.middleware";
import {
  uploadFile,
  uploadFiles,
  streamFile,
  getProjectFiles,
  getUserFiles,
  deleteFile,
} from "@/controllers/uploads.controller";

const router = Router();

// POST   /api/uploads/single             — upload one file to GridFS
router.post("/single", upload.single("file"), uploadFile);

// POST   /api/uploads/multiple           — upload up to 5 files to GridFS
router.post("/multiple", upload.array("files", 5), uploadFiles);

// GET    /api/uploads/file/:fileId       — stream/view a file from GridFS
router.get("/file/:fileId", streamFile);

// GET    /api/uploads/project/:projectId — list all files for a project
router.get("/project/:projectId", getProjectFiles);

// GET    /api/uploads/user/:userId       — list all files for a user
router.get("/user/:userId", getUserFiles);

// DELETE /api/uploads/:fileId            — delete from GridFS + Archive
router.delete("/:fileId", deleteFile);

export default router;