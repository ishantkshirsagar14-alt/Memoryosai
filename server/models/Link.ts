import mongoose, { Schema, Document } from "mongoose";
import { isMockMode, readLocalDB, writeLocalDB } from "../config/db.js";
import { ILink } from "./types.js";

const LinkSchema = new Schema<ILink & Document>(
  {
    _id: { type: String, required: true },
    title: { type: String, required: true },
    url: { type: String, required: true },
    category: {
      type: String,
      enum: ["Website", "YouTube", "GitHub", "Documentation", "Blog", "Other"],
      default: "Website",
    },
    userId: { type: String, required: true, index: true },
    collectionId: { type: String, default: null, index: true },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

export const LinkModel = mongoose.models.Link || mongoose.model<ILink & Document>("Link", LinkSchema);

export const LinkRepo = {
  async findByUserId(userId: string): Promise<ILink[]> {
    if (isMockMode) {
      const db = readLocalDB();
      return db.links.filter((l: ILink) => l.userId === userId);
    }
    return LinkModel.find({ userId }).lean();
  },

  async findById(id: string): Promise<ILink | null> {
    if (isMockMode) {
      const db = readLocalDB();
      return db.links.find((l: ILink) => l._id === id) || null;
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return LinkModel.findById(id).lean();
  },

  async create(data: Partial<ILink> & { userId: string }): Promise<ILink> {
    const now = new Date().toISOString();
    const newLink: ILink = {
      _id: isMockMode ? `l_${Math.random().toString(36).substr(2, 9)}` : new mongoose.Types.ObjectId().toString(),
      title: data.title || "Untitled Link",
      url: data.url || "",
      category: data.category || "Website",
      userId: data.userId,
      collectionId: data.collectionId || null,
      tags: data.tags || [],
      createdAt: now,
      updatedAt: now,
    };

    if (isMockMode) {
      const db = readLocalDB();
      db.links.push(newLink);
      writeLocalDB(db);
      return newLink;
    }

    const created = await LinkModel.create({
      _id: newLink._id,
      title: newLink.title,
      url: newLink.url,
      category: newLink.category,
      userId: newLink.userId,
      collectionId: newLink.collectionId,
      tags: newLink.tags,
    });
    return created.toObject();
  },

  async delete(id: string, userId: string): Promise<boolean> {
    if (isMockMode) {
      const db = readLocalDB();
      const initialLen = db.links.length;
      db.links = db.links.filter((l: ILink) => !(l._id === id && l.userId === userId));
      writeLocalDB(db);
      return db.links.length < initialLen;
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return false;
    }
    const res = await LinkModel.deleteOne({ _id: id, userId });
    return !!res.deletedCount && res.deletedCount > 0;
  }
};
