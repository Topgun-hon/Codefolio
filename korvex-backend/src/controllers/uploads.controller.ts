import { Request, Response } from "express";

export const uploadsController = {
  uploadFile: async (req: Request, res: Response) => {
    try {
      // Implementation here
      res.status(200).json({ message: "File uploaded" });
    } catch (error) {
      res.status(500).json({ error: error });
    }
  },

  deleteFile: async (req: Request, res: Response) => {
    try {
      // Implementation here
      res.status(200).json({ message: "File deleted" });
    } catch (error) {
      res.status(500).json({ error: error });
    }
  },
};
