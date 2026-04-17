import mongoose, { Schema, Document } from "mongoose";

export interface IChat extends Document {
  userId: string;
  message: string;
  response: string;
  createdAt: Date;
}

const chatSchema = new Schema<IChat>(
  {
    userId: { type: String, required: true },
    message: { type: String, required: true },
    response: { type: String },
  },
  { timestamps: true },
);

export const Chat = mongoose.model<IChat>("Chat", chatSchema);
