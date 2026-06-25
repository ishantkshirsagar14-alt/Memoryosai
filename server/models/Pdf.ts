import mongoose, { Schema, Document } from "mongoose";
import { isMockMode, readLocalDB, writeLocalDB } from "../config/db.js";
import { IPdf } from "./types.js";

const PdfSchema = new Schema<IPdf & Document>(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    url: { type: String, required: true },
    textMetadata: { type: String, default: "" },
    userId: { type: String, required: true, index: true },
    size: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const PdfModel = mongoose.models.Pdf || mongoose.model<IPdf & Document>("Pdf", PdfSchema);

export const PdfRepo = {
  async findByUserId(userId: string): Promise<IPdf[]> {
    if (isMockMode) {
      const db = readLocalDB();
      return db.pdfs.filter((p: IPdf) => p.userId === userId);
    }
    return PdfModel.find({ userId }).lean();
  },

  async findById(id: string): Promise<IPdf | null> {
    if (isMockMode) {
      const db = readLocalDB();
      return db.pdfs.find((p: IPdf) => p._id === id) || null;
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return PdfModel.findById(id).lean();
  },

  async create(data: Partial<IPdf> & { userId: string }): Promise<IPdf> {
    const now = new Date().toISOString();
    const newPdf: IPdf = {
      _id: isMockMode ? `p_${Math.random().toString(36).substr(2, 9)}` : new mongoose.Types.ObjectId().toString(),
      name: data.name || "Untitled PDF",
      url: data.url || "",
      textMetadata: data.textMetadata || "",
      userId: data.userId,
      size: data.size || 0,
      createdAt: now,
      updatedAt: now,
    };

    if (isMockMode) {
      const db = readLocalDB();
      db.pdfs.push(newPdf);
      writeLocalDB(db);
      return newPdf;
    }

    const created = await PdfModel.create({
      _id: newPdf._id,
      name: newPdf.name,
      url: newPdf.url,
      textMetadata: newPdf.textMetadata,
      userId: newPdf.userId,
      size: newPdf.size,
    });
    return created.toObject();
  },

  async delete(id: string, userId: string): Promise<boolean> {
    if (isMockMode) {
      const db = readLocalDB();
      const initialLen = db.pdfs.length;
      db.pdfs = db.pdfs.filter((p: IPdf) => !(p._id === id && p.userId === userId));
      writeLocalDB(db);
      return db.pdfs.length < initialLen;
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return false;
    }
    const res = await PdfModel.deleteOne({ _id: id, userId });
    return !!res.deletedCount && res.deletedCount > 0;
  }
};
