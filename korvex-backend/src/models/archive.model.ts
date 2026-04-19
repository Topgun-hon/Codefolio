import mongoose, { Schema, Document } from "mongoose";

export interface IArchive extends Document {
  filename: string;       
  originalName: string;   
  mimetype: string;       
  size: number;           
  gridfsId: string;       
  url: string;            
  userId: string;         
  projectId: string;      
  createdAt: Date;
  updatedAt: Date;
}

const archiveSchema = new Schema<IArchive>(
  {
    filename:     { type: String, required: true },
    originalName: { type: String, required: true },
    mimetype:     { type: String, required: true },
    size:         { type: Number, required: true },
    gridfsId:     { type: String, required: true },
    url:          { type: String, required: true },
    userId:       { type: String, required: true },
    projectId:    { type: String, required: true },
  },
  { timestamps: true },
);

archiveSchema.index({ projectId: 1 });
archiveSchema.index({ userId: 1 });

export const Archive = mongoose.model<IArchive>("Archive", archiveSchema);