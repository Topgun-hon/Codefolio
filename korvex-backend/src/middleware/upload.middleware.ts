import multer from "multer";
import path from "path";
import { FileFilterCallback } from "multer";
import { Request } from "express";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIMETYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".pdf", ".docx"];


const storage = multer.memoryStorage();


const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isMimetypeAllowed = ALLOWED_MIMETYPES.includes(file.mimetype);
  const isExtAllowed = ALLOWED_EXTENSIONS.includes(ext);

  if (isMimetypeAllowed && isExtAllowed) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `File type not allowed. Accepted: ${ALLOWED_EXTENSIONS.join(", ")}`,
      ),
    );
  }
};


export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});
