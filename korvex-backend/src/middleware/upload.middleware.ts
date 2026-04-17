import { Request, Response, NextFunction } from "express";
import { upload } from "../config/multer";

export const uploadMiddleware = upload.single("file");
