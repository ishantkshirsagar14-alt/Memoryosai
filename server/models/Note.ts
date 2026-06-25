import mongoose, { Schema, Document } from "mongoose";
import { isMockMode, readLocalDB, writeLocalDB } from "../config/db.js";
import { INote } from "./types.js";

const NoteSchema = new Schema<INote & Document>(
  {
    _id: { type: String, required: true },
    title: { type: String, required: true },
    content: { type: String, default: "" },
    userId: { type: String, required: true, index: true },
    collectionId: { type: String, default: null, index: true },
    pinned: { type: Boolean, default: false },
    favorite: { type: Boolean, default: false },
    archived: { type: Boolean, default: false },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

NoteSchema.index({ userId: 1, pinned: -1, favorite: -1 });

export const NoteModel = mongoose.models.Note || mongoose.model<INote & Document>("Note", NoteSchema);

export const NoteRepo = {
  async findByUserId(userId: string): Promise<INote[]> {
    if (isMockMode) {
      const db = readLocalDB();
      return db.notes.filter((n: INote) => n.userId === userId);
    }
    return NoteModel.find({ userId }).lean();
  },

  async findById(id: string): Promise<INote | null> {
    if (isMockMode) {
      const db = readLocalDB();
      return db.notes.find((n: INote) => n._id === id) || null;
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return NoteModel.findById(id).lean();
  },

  async create(data: Partial<INote> & { userId: string }): Promise<INote> {
    const now = new Date().toISOString();
    const newNote: INote = {
      _id: isMockMode ? `n_${Math.random().toString(36).substr(2, 9)}` : new mongoose.Types.ObjectId().toString(),
      title: data.title || "Untitled Note",
      content: data.content || "",
      userId: data.userId,
      collectionId: data.collectionId || null,
      pinned: !!data.pinned,
      favorite: !!data.favorite,
      archived: !!data.archived,
      tags: data.tags || [],
      createdAt: now,
      updatedAt: now,
    };

    if (isMockMode) {
      const db = readLocalDB();
      db.notes.push(newNote);
      writeLocalDB(db);
      return newNote;
    }

    const created = await NoteModel.create({
      _id: newNote._id,
      title: newNote.title,
      content: newNote.content,
      userId: newNote.userId,
      collectionId: newNote.collectionId,
      pinned: newNote.pinned,
      favorite: newNote.favorite,
      archived: newNote.archived,
      tags: newNote.tags,
    });
    return created.toObject();
  },

  async findByIdAndUpdate(id: string, userId: string, updates: Partial<INote>): Promise<INote | null> {
    if (isMockMode) {
      const db = readLocalDB();
      const idx = db.notes.findIndex((n: INote) => n._id === id && n.userId === userId);
      if (idx === -1) return null;
      db.notes[idx] = {
        ...db.notes[idx],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      writeLocalDB(db);
      return db.notes[idx];
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return NoteModel.findOneAndUpdate({ _id: id, userId }, updates, { new: true }).lean();
  },

  async delete(id: string, userId: string): Promise<boolean> {
    if (isMockMode) {
      const db = readLocalDB();
      const initialLen = db.notes.length;
      db.notes = db.notes.filter((n: INote) => !(n._id === id && n.userId === userId));
      writeLocalDB(db);
      return db.notes.length < initialLen;
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return false;
    }
    const res = await NoteModel.deleteOne({ _id: id, userId });
    return !!res.deletedCount && res.deletedCount > 0;
  }
};
