import { Request, Response } from "express";
import { uploadsService } from "@/services/upload.service";

// ─── Upload a single file ─────────────────────────────────────────────────────

export const uploadFile = async (req: Request, res: Response) => {
  try {
    const file = req.file;
    const { userId, projectId } = req.body;

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    if (!userId || !projectId) {
      return res.status(400).json({ error: "userId and projectId are required" });
    }

    const baseUrl = `${req.protocol}://${req.get("host")}`;
    const result = await uploadsService.saveFile(file, userId, projectId, baseUrl);

    res.status(201).json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ error: "File upload failed" });
  }
};

// ─── Upload multiple files ────────────────────────────────────────────────────

export const uploadFiles = async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    const { userId, projectId } = req.body;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }
    if (!userId || !projectId) {
      return res.status(400).json({ error: "userId and projectId are required" });
    }

    const baseUrl = `${req.protocol}://${req.get("host")}`;
    const results = await uploadsService.saveFiles(files, userId, projectId, baseUrl);

    res.status(201).json({ success: true, data: results });
  } catch (err) {
    res.status(500).json({ error: "File upload failed" });
  }
};

// ─── Stream a file from GridFS (this is the download/view endpoint) ───────────

export const streamFile = async (req: Request, res: Response) => {
  try {
    const { fileId } = req.params;
    await uploadsService.streamFile(fileId, res);
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve file" });
  }
};

// ─── Get all files for a project ─────────────────────────────────────────────

export const getProjectFiles = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const files = await uploadsService.getProjectFiles(projectId);
    res.json({ success: true, data: files });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch files" });
  }
};

// ─── Get all files for a user ─────────────────────────────────────────────────

export const getUserFiles = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const files = await uploadsService.getUserFiles(userId);
    res.json({ success: true, data: files });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch files" });
  }
};

// ─── Delete a file ────────────────────────────────────────────────────────────

export const deleteFile = async (req: Request, res: Response) => {
  try {
    const { fileId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const deleted = await uploadsService.deleteFile(fileId, userId);

    if (!deleted) {
      return res.status(404).json({ error: "File not found or unauthorized" });
    }

    res.json({ success: true, message: "File deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete file" });
  }
};