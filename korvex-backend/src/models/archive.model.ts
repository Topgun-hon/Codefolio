import mongoose, { Schema, Document } from "mongoose";

export interface IArchive extends Document {
  userId: string;
  projectId: string;
  data: any;
  createdAt: Date;
}

const archiveSchema = new Schema<IArchive>(
  {
    userId: { type: String, required: true },
    projectId: { type: String, required: true },
    data: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

export const Archive = mongoose.model<IArchive>("Archive", archiveSchema);
