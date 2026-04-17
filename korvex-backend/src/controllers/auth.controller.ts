import { Request, Response } from "express";

export const authController = {
  register: async (req: Request, res: Response) => {
    try {
      // Implementation here
      res.status(201).json({ message: "User registered" });
    } catch (error) {
      res.status(500).json({ error: error });
    }
  },

  login: async (req: Request, res: Response) => {
    try {
      // Implementation here
      res.status(200).json({ message: "User logged in" });
    } catch (error) {
      res.status(500).json({ error: error });
    }
  },
};
