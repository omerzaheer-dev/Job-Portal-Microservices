import multer, { type StorageEngine } from "multer";
import path from "path";
import { fileURLToPath } from "url";
import type { Request } from "express";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage: StorageEngine = multer.diskStorage({
  destination: function (req: Request, file, cb) {
    const dirPath = path.join(__dirname, "../public/temp");
    cb(null, dirPath);
  },
  filename: function (req: Request, file, cb) {
    cb(null, file.originalname);
  },
});

export const upload = multer({
  storage,
});

export const memoryStorageUpload = multer({
  storage: multer.memoryStorage(),
});
