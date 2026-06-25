export interface IUser {
  _id: string;
  username: string;
  email: string;
  passwordHash: string;
  profilePic?: string;
  isPremium?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ICollection {
  _id: string;
  name: string;
  icon: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface INote {
  _id: string;
  title: string;
  content: string;
  userId: string;
  collectionId?: string | null;
  pinned: boolean;
  favorite: boolean;
  archived: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ILink {
  _id: string;
  title: string;
  url: string;
  category: "Website" | "YouTube" | "GitHub" | "Documentation" | "Blog" | "Other";
  userId: string;
  collectionId?: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IPdf {
  _id: string;
  name: string;
  url: string;
  textMetadata?: string;
  userId: string;
  size?: number; // size in bytes
  createdAt: string;
  updatedAt: string;
}

export interface IChatMessage {
  role: "user" | "model";
  content: string;
  createdAt: string;
}

export interface IChat {
  _id: string;
  title: string;
  userId: string;
  messages: IChatMessage[];
  createdAt: string;
  updatedAt: string;
}
