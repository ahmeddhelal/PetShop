const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const multer = require("multer");

const uploadsDirectory = path.join(__dirname, "..", "uploads");
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const imageExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif"
};

const uploadProductImages = multer({
  storage: multer.diskStorage({
    destination: (req, file, callback) => callback(null, uploadsDirectory),
    filename: (req, file, callback) => {
      callback(null, `${crypto.randomUUID()}${imageExtensions[file.mimetype]}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, callback) => {
    if (!allowedImageTypes.has(file.mimetype)) {
      const error = new Error("Pictures must be JPEG, PNG, WebP, or GIF files.");
      error.status = 400;
      callback(error);
      return;
    }
    callback(null, true);
  }
});

async function removeUploadedFiles(files) {
  await Promise.all(files.map((file) => fs.unlink(file.path).catch((error) => {
    if (error.code !== "ENOENT") {
      throw error;
    }
  })));
}

function getUploadedFilePath(imageUrl) {
  return path.join(uploadsDirectory, path.basename(imageUrl));
}

module.exports = { uploadProductImages, removeUploadedFiles, getUploadedFilePath };
