import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
  title: string;
  description: string;
  userId: string;
  status?: "active" | "completed" | "draft";
  tags?: string[];
  problemStatement?: string;
  solution: string;
  technologies: string[];
  teamMembers?: string[];
  repositoryLink?: string;
  liveDemoLink?: string;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true },
    description: { type: String },
    userId: { type: String, required: true },
    status: { type: String, enum: ["active", "completed", "draft"] },
    tags: [{ type: String }],
    problemStatement: { type: String },
    solution: { type: String, required: true },
    technologies: [{ type: String }],
    teamMembers: [{ type: String }],
    repositoryLink: { type: String },
    liveDemoLink: { type: String },   
  },
  { timestamps: true },
);

export const Project = mongoose.model<IProject>("Project", projectSchema);
