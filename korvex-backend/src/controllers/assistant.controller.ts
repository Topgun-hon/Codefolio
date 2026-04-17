import { Request, Response } from "express";
import * as assistantService from "../services/assistant.service";

export const chat = async (req: Request, res: Response) => {
  try {
    const { userId, message } = req.body;

    if (!userId || !message) {
      return res.status(400).json({
        error: "userId and message are required"
      });
    }

    const result = await assistantService.handleChat(userId, message);

    res.json({
      success: true,
      data: result
    });
  } catch (err) {
    res.status(500).json({ error: "AI failed" });
  }
};