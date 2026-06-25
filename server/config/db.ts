import mongoose from "mongoose";
import path from "path";
import fs from "fs";

export let isMockMode = false;

// Path for JSON local fallback DB
export const LOCAL_DB_PATH = path.join(process.cwd(), "data", "db.json");

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  
  if (!uri || uri.includes("your_mongodb_atlas_uri") || uri.includes("MY_MONGODB_URI")) {
    console.warn("⚠️ MONGODB_URI is not configured in .env. Falling back to Local JSON database mode.");
    isMockMode = true;
    initializeLocalDB();
    return;
  }

  try {
    mongoose.set("strictQuery", false);
    await mongoose.connect(uri);
    console.log("🚀 Connected to MongoDB Atlas successfully!");
  } catch (err: any) {
    console.error(`❌ MongoDB Atlas connection error: ${err.message}`);
    console.warn("⚠️ Falling back to Local JSON database mode.");
    isMockMode = true;
    initializeLocalDB();
  }
}

function initializeLocalDB() {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const defaultData = {
      users: [],
      notes: [],
      links: [],
      collections: [],
      pdfs: [],
      chats: []
    };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(defaultData, null, 2));
    console.log("📁 Created local JSON database at data/db.json");
  } else {
    console.log("📁 Loaded existing local JSON database from data/db.json");
  }
}

// Helper to read local JSON database
export function readLocalDB(): any {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      initializeLocalDB();
    }
    const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading local DB, resetting", err);
    return { users: [], notes: [], links: [], collections: [], pdfs: [], chats: [] };
  }
}

// Helper to write local JSON database
export function writeLocalDB(data: any) {
  try {
    const dir = path.dirname(LOCAL_DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing to local DB", err);
  }
}
