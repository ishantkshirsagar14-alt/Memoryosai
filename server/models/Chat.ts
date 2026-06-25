import mongoose, { Schema, Document } from "mongoose";
import { isMockMode, readLocalDB, writeLocalDB } from "../config/db.js";
import { IChat, IChatMessage } from "./types.js";

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    role: { type: String, enum: ["user", "model"], required: true },
    content: { type: String, required: true },
    createdAt: { type: String, required: true }
  },
  { _id: false }
);

const ChatSchema = new Schema<IChat & Document>(
  {
    _id: { type: String, required: true },
    title: { type: String, required: true },
    userId: { type: String, required: true, index: true },
    messages: [ChatMessageSchema],
  },
  { timestamps: true }
);

export const ChatModel = mongoose.models.Chat || mongoose.model<IChat & Document>("Chat", ChatSchema);

export const ChatRepo = {
  async findByUserId(userId: string): Promise<IChat[]> {
    if (isMockMode) {
      const db = readLocalDB();
      return db.chats.filter((c: IChat) => c.userId === userId);
    }
    return ChatModel.find({ userId }).sort({ updatedAt: -1 }).lean();
  },

  async findById(id: string): Promise<IChat | null> {
    if (isMockMode) {
      const db = readLocalDB();
      return db.chats.find((c: IChat) => c._id === id) || null;
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return ChatModel.findById(id).lean();
  },

  async create(data: Partial<IChat> & { userId: string }): Promise<IChat> {
    const now = new Date().toISOString();
    const newChat: IChat = {
      _id: isMockMode ? `ch_${Math.random().toString(36).substr(2, 9)}` : new mongoose.Types.ObjectId().toString(),
      title: data.title || "New AI Chat",
      userId: data.userId,
      messages: data.messages || [],
      createdAt: now,
      updatedAt: now,
    };

    if (isMockMode) {
      const db = readLocalDB();
      db.chats.push(newChat);
      writeLocalDB(db);
      return newChat;
    }

    const created = await ChatModel.create({
      _id: newChat._id,
      title: newChat.title,
      userId: newChat.userId,
      messages: newChat.messages,
    });
    return created.toObject();
  },

  async addMessage(id: string, userId: string, message: { role: "user" | "model"; content: string }): Promise<IChat | null> {
    const newMessage: IChatMessage = {
      role: message.role,
      content: message.content,
      createdAt: new Date().toISOString()
    };

    if (isMockMode) {
      const db = readLocalDB();
      const idx = db.chats.findIndex((c: IChat) => c._id === id && c.userId === userId);
      if (idx === -1) return null;
      db.chats[idx].messages.push(newMessage);
      db.chats[idx].updatedAt = new Date().toISOString();
      writeLocalDB(db);
      return db.chats[idx];
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }

    return ChatModel.findOneAndUpdate(
      { _id: id, userId },
      { 
        $push: { messages: newMessage },
        $set: { updatedAt: new Date() }
      },
      { new: true }
    ).lean();
  },

  async delete(id: string, userId: string): Promise<boolean> {
    if (isMockMode) {
      const db = readLocalDB();
      const initialLen = db.chats.length;
      db.chats = db.chats.filter((c: IChat) => !(c._id === id && c.userId === userId));
      writeLocalDB(db);
      return db.chats.length < initialLen;
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return false;
    }
    const res = await ChatModel.deleteOne({ _id: id, userId });
    return !!res.deletedCount && res.deletedCount > 0;
  }
};
