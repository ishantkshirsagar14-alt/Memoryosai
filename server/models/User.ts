import mongoose, { Schema, Document } from "mongoose";
import { isMockMode, readLocalDB, writeLocalDB } from "../config/db.js";
import { IUser } from "./types.js";

const UserSchema = new Schema<IUser & Document>(
  {
    _id: { type: String, required: true },
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    profilePic: { type: String, default: "" },
    isPremium: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// We define standard Mongoose models, which won't break if MongoDB is not connected
// because Mongoose queues commands or we bypass them entirely in Mock Mode.
export const UserModel = mongoose.models.User || mongoose.model<IUser & Document>("User", UserSchema);

export const UserRepo = {
  async findOne(filter: { email?: string; username?: string }): Promise<IUser | null> {
    if (isMockMode) {
      const db = readLocalDB();
      const user = db.users.find((u: IUser) => {
        if (filter.email && u.email.toLowerCase() === filter.email.toLowerCase()) return true;
        if (filter.username && u.username.toLowerCase() === filter.username.toLowerCase()) return true;
        return false;
      });
      return user || null;
    }
    return UserModel.findOne(filter).lean();
  },

  async findById(id: string): Promise<IUser | null> {
    if (isMockMode) {
      const db = readLocalDB();
      const user = db.users.find((u: IUser) => u._id === id);
      return user || null;
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return UserModel.findById(id).lean();
  },

  async create(data: Partial<IUser>): Promise<IUser> {
    const now = new Date().toISOString();
    const newUser: IUser = {
      _id: isMockMode ? `u_${Math.random().toString(36).substr(2, 9)}` : new mongoose.Types.ObjectId().toString(),
      username: data.username || "",
      email: data.email || "",
      passwordHash: data.passwordHash || "",
      profilePic: data.profilePic || "",
      isPremium: data.isPremium || false,
      createdAt: now,
      updatedAt: now,
    };

    if (isMockMode) {
      const db = readLocalDB();
      db.users.push(newUser);
      writeLocalDB(db);
      return newUser;
    }

    const created = await UserModel.create({
      _id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      passwordHash: newUser.passwordHash,
      profilePic: newUser.profilePic,
      isPremium: newUser.isPremium
    });
    return created.toObject();
  },

  async findByIdAndUpdate(id: string, updates: Partial<IUser>): Promise<IUser | null> {
    if (isMockMode) {
      const db = readLocalDB();
      const idx = db.users.findIndex((u: IUser) => u._id === id);
      if (idx === -1) return null;
      db.users[idx] = {
        ...db.users[idx],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      writeLocalDB(db);
      return db.users[idx];
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return UserModel.findByIdAndUpdate(id, updates, { new: true }).lean();
  }
};
