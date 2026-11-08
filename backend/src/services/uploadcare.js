import { uploadFile } from "@uploadcare/upload-client";
import { USE_REMOTE_STORAGE } from "../config/uploads.js";

export async function uploadToUploadcare(file) {
  const result = await uploadFile(file.buffer, {
    publicKey: process.env.UPLOADCARE_PUBLIC_KEY,
    fileName: file.originalname,
    contentType: file.mimetype,
    store: true,
  });
  return result.cdnUrl;
}

export async function pushToRemote(req, res, next) {
  if (!USE_REMOTE_STORAGE) return next();
  try {
    const files = [];
    if (req.file) files.push(req.file);
    if (Array.isArray(req.files)) files.push(...req.files);
    else if (req.files) files.push(...Object.values(req.files).flat());

    await Promise.all(
      files.map(async (f) => {
        const url = await uploadToUploadcare(f);
        f.path = url;
        f.filename = url;
      })
    );
    next();
  } catch (err) {
    next(err);
  }
}
