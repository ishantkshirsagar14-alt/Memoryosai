import mongoose, { Schema, Document } from "mongoose";
import { isMockMode, readLocalDB, writeLocalDB } from "../config/db.js";
import { ICollection } from "./types.js";

const CollectionSchema = new Schema<ICollection & Document>(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    icon: { type: String, required: true },
    description: { type: String },
    userId: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

// Add unique index per user for collection names
CollectionSchema.index({ userId: 1, name: 1 }, { unique: true });

export const CollectionModel = mongoose.models.Collection || mongoose.model<ICollection & Document>("Collection", CollectionSchema);

export const CollectionRepo = {
  async findByUserId(userId: string): Promise<ICollection[]> {
    if (isMockMode) {
      const db = readLocalDB();
      return db.collections.filter((c: ICollection) => c.userId === userId);
    }
    return CollectionModel.find({ userId }).lean();
  },

  async findById(id: string): Promise<ICollection | null> {
    if (isMockMode) {
      const db = readLocalDB();
      return db.collections.find((c: ICollection) => c._id === id) || null;
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return CollectionModel.findById(id).lean();
  },

  async create(data: Partial<ICollection> & { userId: string }): Promise<ICollection> {
    const now = new Date().toISOString();
    const newColl: ICollection = {
      _id: isMockMode ? `c_${Math.random().toString(36).substr(2, 9)}` : new mongoose.Types.ObjectId().toString(),
      name: data.name || "Untitled Folder",
      icon: data.icon || "Folder",
      description: data.description || "",
      userId: data.userId,
      createdAt: now,
      updatedAt: now,
    };

    if (isMockMode) {
      const db = readLocalDB();
      // Check for duplicates
      const dup = db.collections.find((c: ICollection) => c.userId === data.userId && c.name.toLowerCase() === newColl.name.toLowerCase());
      if (dup) {
        throw new Error("A folder with this name already exists.");
      }
      db.collections.push(newColl);
      writeLocalDB(db);
      return newColl;
    }

    const created = await CollectionModel.create({
      _id: newColl._id,
      name: newColl.name,
      icon: newColl.icon,
      description: newColl.description,
      userId: newColl.userId,
    });
    return created.toObject();
  },

  async delete(id: string, userId: string): Promise<boolean> {
    if (isMockMode) {
      const db = readLocalDB();
      const initialLen = db.collections.length;
      db.collections = db.collections.filter((c: ICollection) => !(c._id === id && c.userId === userId));
      
      // Also unassign this collection from all notes and links
      db.notes = db.notes.map((n: any) => n.collectionId === id ? { ...n, collectionId: null } : n);
      db.links = db.links.map((l: any) => l.collectionId === id ? { ...l, collectionId: null } : l);
      
      writeLocalDB(db);
      return db.collections.length < initialLen;
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return false;
    }

    const res = await CollectionModel.deleteOne({ _id: id, userId });
    
    // Unassign related notes and links
    if (res.deletedCount && res.deletedCount > 0) {
      const { NoteModel } = await import("./Note.js");
      const { LinkModel } = await import("./Link.js");
      await NoteModel.updateMany({ collectionId: id }, { $set: { collectionId: null } });
      await LinkModel.updateMany({ collectionId: id }, { $set: { collectionId: null } });
      return true;
    }
    return false;
  }
};
