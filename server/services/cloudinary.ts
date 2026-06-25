import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

// Check if Cloudinary is configured
const hasCloudinary = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET;

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  console.log("☁️ Cloudinary configured successfully.");
} else {
  console.warn("⚠️ Cloudinary credentials missing in .env. Falling back to local file storage.");
}

export const UPLOADS_DIR = path.join(process.cwd(), "data", "uploads");

// Initialize local uploads folder
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export interface UploadResult {
  url: string;
  size?: number;
}

/**
 * Uploads a file buffer or local file path to Cloudinary or falls back to local storage
 */
export async function uploadFile(
  file: Express.Multer.File,
  folder: "profiles" | "pdfs"
): Promise<UploadResult> {
  if (hasCloudinary) {
    try {
      // Use Cloudinary with stream upload for multer memory storage buffer
      return new Promise<UploadResult>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: `memoryos/${folder}`,
            resource_type: "auto",
          },
          (error, result) => {
            if (error) {
              console.error("Cloudinary upload failed, falling back to local:", error);
              // Fallback to local on upload error
              resolve(saveFileLocally(file));
            } else if (result) {
              resolve({
                url: result.secure_url,
                size: result.bytes,
              });
            } else {
              resolve(saveFileLocally(file));
            }
          }
        );
        uploadStream.end(file.buffer);
      });
    } catch (err) {
      console.error("Cloudinary connection issue, using local storage:", err);
      return saveFileLocally(file);
    }
  } else {
    return saveFileLocally(file);
  }
}

/**
 * Helper to save a file to local storage and return its server URL path
 */
function saveFileLocally(file: Express.Multer.File): UploadResult {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  // Create a unique file name
  const ext = path.extname(file.originalname) || ".bin";
  const uniqueName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`;
  const filePath = path.join(UPLOADS_DIR, uniqueName);

  fs.writeFileSync(filePath, file.buffer);
  
  // Return a relative URL path that our Express static route will serve
  const url = `/api/uploads/${uniqueName}`;
  console.log(`💾 File saved locally: ${url} (size: ${file.size} bytes)`);
  return {
    url,
    size: file.size,
  };
}
