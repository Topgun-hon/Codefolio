import mongoose from "mongoose";
import { Readable } from "stream";
import { GridFSBucket, ObjectId } from "mongodb";
import { Archive, IArchive } from "@/models/archive.model";
import { Response } from "express";


export interface UploadedFileResult {
  id: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
  gridfsId: string;
  projectId: string;
  userId: string;
  createdAt: Date;
}

function getBucket(): GridFSBucket {
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB not connected");
  return new GridFSBucket(db, { bucketName: "uploads" });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toResult(doc: IArchive): UploadedFileResult {
  return {
    id:           doc._id.toString(),
    filename:     doc.filename,
    originalName: doc.originalName,
    mimetype:     doc.mimetype,
    size:         doc.size,
    url:          doc.url,
    gridfsId:     doc.gridfsId,
    projectId:    doc.projectId,
    userId:       doc.userId,
    createdAt:    doc.createdAt,
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export class UploadsService {

  // ── Upload one file: buffer → GridFS → Archive record ────────────────────

  async saveFile(
    file: Express.Multer.File,
    userId: string,
    projectId: string,
    baseUrl: string,
  ): Promise<UploadedFileResult> {
    const bucket = getBucket();

    // 1. Stream the in-memory buffer into GridFS
    const gridfsId = await new Promise<ObjectId>((resolve, reject) => {
      const readableStream = Readable.from(file.buffer);

      const uploadStream = bucket.openUploadStream(file.originalname, {
        contentType: file.mimetype,
        metadata: { userId, projectId },
      });

      readableStream.pipe(uploadStream);

      uploadStream.on("finish", () => resolve(uploadStream.id as ObjectId));
      uploadStream.on("error", reject);
    });

    // 2. Build the download URL using the GridFS file id
    const url = `${baseUrl}/api/uploads/file/${gridfsId}`;

    // 3. Save metadata to the Archive collection
    const archive = await Archive.create({
      filename:     file.originalname.replace(/\s+/g, "_"),
      originalName: file.originalname,
      mimetype:     file.mimetype,
      size:         file.size,
      gridfsId:     gridfsId.toString(),
      url,
      userId,
      projectId,
    });

    return toResult(archive);
  }

  // ── Upload multiple files ─────────────────────────────────────────────────

  async saveFiles(
    files: Express.Multer.File[],
    userId: string,
    projectId: string,
    baseUrl: string,
  ): Promise<UploadedFileResult[]> {
    return Promise.all(
      files.map((file) => this.saveFile(file, userId, projectId, baseUrl)),
    );
  }

  // ── Stream a file from GridFS back to the HTTP response ──────────────────
  // This is what powers GET /api/uploads/file/:fileId

  async streamFile(gridfsId: string, res: Response): Promise<void> {
    const bucket = getBucket();
    const objectId = new ObjectId(gridfsId);

    // Find the file metadata in GridFS to get the mimetype
    const files = await bucket.find({ _id: objectId }).toArray();

    if (!files.length) {
      res.status(404).json({ error: "File not found" });
      return;
    }

    const file = files[0];

    // Set correct headers so the browser knows how to handle the file
    res.set("Content-Type", file.contentType ?? "application/octet-stream");
    res.set("Content-Disposition", `inline; filename="${file.filename}"`);

    // Pipe the file bytes directly from MongoDB to the HTTP response
    const downloadStream = bucket.openDownloadStream(objectId);
    downloadStream.pipe(res);

    downloadStream.on("error", () => {
      res.status(500).json({ error: "Failed to stream file" });
    });
  }

  // ── Get all files for a project ───────────────────────────────────────────

  async getProjectFiles(projectId: string): Promise<UploadedFileResult[]> {
    const files = await Archive.find({ projectId }).sort({ createdAt: -1 });
    return files.map(toResult);
  }

  // ── Get all files for a user ──────────────────────────────────────────────

  async getUserFiles(userId: string): Promise<UploadedFileResult[]> {
    const files = await Archive.find({ userId }).sort({ createdAt: -1 });
    return files.map(toResult);
  }

  // ── Delete: remove from GridFS + Archive ──────────────────────────────────

  async deleteFile(fileId: string, userId: string): Promise<boolean> {
    const archive = await Archive.findOne({ _id: fileId, userId });
    if (!archive) return false;

    // Delete binary data from GridFS
    const bucket = getBucket();
    await bucket.delete(new ObjectId(archive.gridfsId));

    // Delete metadata from Archive collection
    await Archive.deleteOne({ _id: fileId });
    return true;
  }
}

export const uploadsService = new UploadsService();