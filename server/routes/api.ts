import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";

import { authMiddleware, AuthenticatedRequest } from "../middleware/auth.js";
import { 
  UserRepo, 
  NoteRepo, 
  LinkRepo, 
  CollectionRepo, 
  PdfRepo, 
  ChatRepo,
  IUser,
  INote,
  ILink,
  ICollection,
  IPdf,
  IChat
} from "../models/index.js";
import { uploadFile } from "../services/cloudinary.js";
import { extractPdfText } from "../services/pdfParser.js";
import { 
  askGemini, 
  summarizeText, 
  generateSmartTags, 
  generateQuiz, 
  generateFlashcards 
} from "../services/gemini.js";

const router = Router();
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

const JWT_SECRET = process.env.JWT_SECRET || "memoryos_super_secret_key_2026";

// Standard Async Error Handler
const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// =========================================================================
// AUTHENTICATION & USER ENDPOINTS
// =========================================================================

// POST /api/auth/register
router.post("/auth/register", asyncHandler(async (req: Request, res: Response) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: "Username, email, and password are required." });
  }

  const existingUser = await UserRepo.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ error: "User with this email already exists." });
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const newUser = await UserRepo.create({
    username,
    email,
    passwordHash,
    profilePic: ""
  });

  const token = jwt.sign({ id: newUser._id, email: newUser.email }, JWT_SECRET, { expiresIn: "7d" });

  res.status(201).json({
    message: "Registration successful!",
    token,
    user: {
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      profilePic: newUser.profilePic,
      isPremium: newUser.isPremium || false,
      storageUsed: 0,
      storageLimit: 5 * 1024 * 1024
    }
  });
}));

// POST /api/auth/login
router.post("/auth/login", asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = await UserRepo.findOne({ email });
  if (!user) {
    return res.status(400).json({ error: "Invalid email or password." });
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return res.status(400).json({ error: "Invalid email or password." });
  }

  const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

  const pdfs = await PdfRepo.findByUserId(user._id);
  const storageUsed = pdfs.reduce((sum, p) => sum + (p.size || 0), 0);
  const storageLimit = user.isPremium ? 5 * 1024 * 1024 * 1024 : 5 * 1024 * 1024;

  res.json({
    message: "Login successful!",
    token,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      profilePic: user.profilePic,
      isPremium: user.isPremium || false,
      storageUsed,
      storageLimit
    }
  });
}));

// GET /api/user/profile
router.get("/user/profile", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const user = await UserRepo.findById(userId);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }

  const pdfs = await PdfRepo.findByUserId(userId);
  const storageUsed = pdfs.reduce((sum, p) => sum + (p.size || 0), 0);
  const storageLimit = user.isPremium ? 5 * 1024 * 1024 * 1024 : 5 * 1024 * 1024;

  res.json({
    id: user._id,
    username: user.username,
    email: user.email,
    profilePic: user.profilePic,
    isPremium: user.isPremium || false,
    storageUsed,
    storageLimit,
    createdAt: user.createdAt
  });
}));

// PUT /api/user/profile
router.put("/user/profile", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const { username, email } = req.body;

  if (!username || !email) {
    return res.status(400).json({ error: "Username and email are required." });
  }

  const updated = await UserRepo.findByIdAndUpdate(userId, { username, email });
  if (!updated) {
    return res.status(404).json({ error: "User not found." });
  }

  const pdfs = await PdfRepo.findByUserId(userId);
  const storageUsed = pdfs.reduce((sum, p) => sum + (p.size || 0), 0);
  const storageLimit = updated.isPremium ? 5 * 1024 * 1024 * 1024 : 5 * 1024 * 1024;

  res.json({
    message: "Profile updated successfully!",
    user: {
      id: updated._id,
      username: updated.username,
      email: updated.email,
      profilePic: updated.profilePic,
      isPremium: updated.isPremium || false,
      storageUsed,
      storageLimit
    }
  });
}));

// POST /api/user/upgrade
router.post("/user/upgrade", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const updated = await UserRepo.findByIdAndUpdate(userId, { isPremium: true });
  if (!updated) {
    return res.status(404).json({ error: "User not found." });
  }

  const pdfs = await PdfRepo.findByUserId(userId);
  const storageUsed = pdfs.reduce((sum, p) => sum + (p.size || 0), 0);
  const storageLimit = 5 * 1024 * 1024 * 1024; // 5GB for Premium

  res.json({
    message: "Successfully upgraded to MemoryOS Premium!",
    user: {
      id: updated._id,
      username: updated.username,
      email: updated.email,
      profilePic: updated.profilePic,
      isPremium: true,
      storageUsed,
      storageLimit
    }
  });
}));

// PUT /api/user/change-password
router.put("/user/change-password", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "Current password and new password are required." });
  }

  const user = await UserRepo.findById(userId);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    return res.status(400).json({ error: "Incorrect current password." });
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(newPassword, salt);

  await UserRepo.findByIdAndUpdate(userId, { passwordHash });

  res.json({ message: "Password changed successfully!" });
}));

// PUT /api/user/profile-picture (Via Multer and Cloudinary fallback)
router.put("/user/profile-picture", authMiddleware, upload.single("image"), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  if (!req.file) {
    return res.status(400).json({ error: "Please upload an image file." });
  }

  const uploadRes = await uploadFile(req.file, "profiles");
  const updated = await UserRepo.findByIdAndUpdate(userId, { profilePic: uploadRes.url });

  res.json({
    message: "Profile picture updated successfully!",
    profilePic: uploadRes.url
  });
}));

// =========================================================================
// NOTES ENDPOINTS
// =========================================================================

// GET /api/notes
router.get("/notes", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const notes = await NoteRepo.findByUserId(userId);
  res.json(notes);
}));

// POST /api/notes
router.post("/notes", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const { title, content, collectionId, pinned, favorite, archived, tags } = req.body;

  let finalTags = tags || [];
  
  // Auto-generate tags if requested and content is rich
  if (req.body.autoTag && content && content.length > 20 && finalTags.length === 0) {
    try {
      finalTags = await generateSmartTags(content);
    } catch (e) {
      console.warn("Failed to generate tags automatically:", e);
    }
  }

  const newNote = await NoteRepo.create({
    title: title || "Untitled Note",
    content: content || "",
    userId,
    collectionId: collectionId || null,
    pinned: !!pinned,
    favorite: !!favorite,
    archived: !!archived,
    tags: finalTags
  });

  res.status(201).json(newNote);
}));

// PUT /api/notes/:id
router.put("/notes/:id", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const noteId = req.params.id;

  const updated = await NoteRepo.findByIdAndUpdate(noteId, userId, req.body);
  if (!updated) {
    return res.status(404).json({ error: "Note not found or unauthorized." });
  }

  res.json(updated);
}));

// DELETE /api/notes/:id
router.delete("/notes/:id", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const noteId = req.params.id;

  const success = await NoteRepo.delete(noteId, userId);
  if (!success) {
    return res.status(404).json({ error: "Note not found or unauthorized." });
  }

  res.json({ message: "Note deleted successfully!" });
}));

// =========================================================================
// COLLECTIONS ENDPOINTS
// =========================================================================

// GET /api/collections
router.get("/collections", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const colls = await CollectionRepo.findByUserId(userId);
  res.json(colls);
}));

// POST /api/collections
router.post("/collections", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const { name, icon, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Folder name is required." });
  }

  try {
    const newColl = await CollectionRepo.create({
      name,
      icon: icon || "Folder",
      description: description || "",
      userId
    });
    res.status(201).json(newColl);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}));

// DELETE /api/collections/:id
router.delete("/collections/:id", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const collId = req.params.id;

  const success = await CollectionRepo.delete(collId, userId);
  if (!success) {
    return res.status(404).json({ error: "Folder not found or unauthorized." });
  }

  res.json({ message: "Folder and references unassigned/deleted successfully!" });
}));

// =========================================================================
// LINKS ENDPOINTS
// =========================================================================

// GET /api/links
router.get("/links", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const links = await LinkRepo.findByUserId(userId);
  res.json(links);
}));

// POST /api/links
router.post("/links", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const { title, url, collectionId, tags } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required." });
  }

  // Smart categorization based on URL regex
  let category: "Website" | "YouTube" | "GitHub" | "Documentation" | "Blog" | "Other" = "Website";
  const urlLower = url.toLowerCase();

  if (urlLower.includes("youtube.com") || urlLower.includes("youtu.be")) {
    category = "YouTube";
  } else if (urlLower.includes("github.com")) {
    category = "GitHub";
  } else if (urlLower.includes("docs.") || urlLower.includes("/docs") || urlLower.includes("mdn") || urlLower.includes("readme")) {
    category = "Documentation";
  } else if (urlLower.includes("medium.com") || urlLower.includes("dev.to") || urlLower.includes("/blog") || urlLower.includes("substack.com")) {
    category = "Blog";
  }

  // Derive title from URL if not provided
  let finalTitle = title;
  if (!finalTitle) {
    try {
      const urlObj = new URL(url);
      finalTitle = urlObj.hostname.replace("www.", "") + urlObj.pathname.slice(0, 20);
    } catch (e) {
      finalTitle = url;
    }
  }

  // Generate automated tags if requested
  let finalTags = tags || [];
  if (req.body.autoTag) {
    try {
      finalTags = await generateSmartTags(`${finalTitle} ${category} ${url}`);
    } catch (e) {
      console.warn("Auto link tagging failed:", e);
    }
  }

  const newLink = await LinkRepo.create({
    title: finalTitle,
    url,
    category,
    userId,
    collectionId: collectionId || null,
    tags: finalTags
  });

  res.status(201).json(newLink);
}));

// DELETE /api/links/:id
router.delete("/links/:id", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const linkId = req.params.id;

  const success = await LinkRepo.delete(linkId, userId);
  if (!success) {
    return res.status(404).json({ error: "Link not found or unauthorized." });
  }

  res.json({ message: "Link deleted successfully!" });
}));

// =========================================================================
// PDF UPLOAD & PARSER ENDPOINTS
// =========================================================================

const handlePdfUpload = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  if (!req.file) {
    return res.status(400).json({ error: "Please upload a PDF file." });
  }

  // Get user details
  const user = await UserRepo.findById(userId);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }

  // Calculate current storage used
  const pdfs = await PdfRepo.findByUserId(userId);
  const storageUsed = pdfs.reduce((sum, p) => sum + (p.size || 0), 0);
  const isPremium = !!user.isPremium;
  const storageLimit = isPremium ? 5 * 1024 * 1024 * 1024 : 5 * 1024 * 1024; // 5GB for Premium, 5MB for Free

  if (storageUsed + req.file.size > storageLimit) {
    return res.status(400).json({
      error: `Storage quota exceeded. Your current storage usage is ${(storageUsed / (1024 * 1024)).toFixed(2)} MB of ${isPremium ? "5 GB" : "5 MB"}. Please upgrade to Premium for 5 GB storage space!`,
      quotaExceeded: true,
      storageUsed,
      storageLimit
    });
  }

  // Upload to Cloudinary or fallback to local uploads folder
  const uploadRes = await uploadFile(req.file, "pdfs");

  // Extract metadata and text from the PDF buffer
  const textMetadata = extractPdfText(req.file.buffer, req.file.originalname);

  const newPdf = await PdfRepo.create({
    name: req.file.originalname,
    url: uploadRes.url,
    textMetadata,
    userId,
    size: uploadRes.size || req.file.size
  });

  res.status(201).json({
    message: "PDF uploaded and indexed successfully!",
    pdf: newPdf
  });
});

// Register both /pdf/upload and /pdfs/upload for frontend compatibility
router.post("/pdf/upload", authMiddleware, upload.single("pdf"), handlePdfUpload);
router.post("/pdfs/upload", authMiddleware, upload.single("pdf"), handlePdfUpload);

// GET /api/pdfs
router.get("/pdfs", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const pdfs = await PdfRepo.findByUserId(userId);
  res.json(pdfs);
}));

// DELETE /api/pdfs/:id
router.delete("/pdfs/:id", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const pdfId = req.params.id;

  const success = await PdfRepo.delete(pdfId, userId);
  if (!success) {
    return res.status(404).json({ error: "PDF not found or unauthorized." });
  }

  res.json({ message: "PDF deleted successfully!" });
}));

// =========================================================================
// COGNITIVE GEMINI AI ENDPOINTS
// =========================================================================

// POST /api/ai/chat
router.post("/ai/chat", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const { chatId, message, contextPdfId, contextNoteId, contextType, contextId } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required." });
  }

  // Support both contextPdfId/contextNoteId and newer contextType/contextId convention
  const pdfId = contextPdfId || (contextType === "pdf" ? contextId : null);
  const noteId = contextNoteId || (contextType === "note" ? contextId : null);

  // 1. Gather context from notes, PDFs or existing chat
  let contextText = "";
  if (pdfId) {
    const pdf = await PdfRepo.findById(pdfId);
    if (pdf && pdf.userId === userId) {
      contextText += `[Context from Document ${pdf.name}]:\n${pdf.textMetadata}\n\n`;
    }
  }
  if (noteId) {
    const note = await NoteRepo.findById(noteId);
    if (note && note.userId === userId) {
      contextText += `[Context from Note "${note.title}"]:\n${note.content}\n\n`;
    }
  }

  // 2. Load or create chat session history
  let activeChat: IChat;
  if (chatId) {
    const existing = await ChatRepo.findById(chatId);
    if (existing && existing.userId === userId) {
      activeChat = existing;
    } else {
      activeChat = await ChatRepo.create({ title: message.slice(0, 30), userId, messages: [] });
    }
  } else {
    activeChat = await ChatRepo.create({ title: message.slice(0, 30), userId, messages: [] });
  }

  // 3. Update DB with user query
  await ChatRepo.addMessage(activeChat._id, userId, { role: "user", content: message });

  // 4. Query Gemini with history
  const history = activeChat.messages.map((m) => ({
    role: m.role as "user" | "model",
    content: m.content
  }));

  const aiReply = await askGemini(history, message, contextText || undefined);

  // 5. Update DB with Gemini response
  const updatedChat = await ChatRepo.addMessage(activeChat._id, userId, { role: "model", content: aiReply });

  res.json({
    chatId: activeChat._id,
    response: aiReply,
    reply: aiReply,
    chat: updatedChat
  });
}));

// GET /api/ai/chats
router.get("/ai/chats", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const chats = await ChatRepo.findByUserId(userId);
  res.json(chats);
}));

// DELETE /api/ai/chats/:id
router.delete("/ai/chats/:id", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const chatId = req.params.id;

  const success = await ChatRepo.delete(chatId, userId);
  if (!success) {
    return res.status(404).json({ error: "Chat thread not found or unauthorized." });
  }

  res.json({ message: "Chat thread deleted successfully!" });
}));

// POST /api/ai/summarize
router.post("/ai/summarize", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { text, style } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text is required to summarize." });
  }

  const result = await summarizeText(text, style || "summary");
  res.json({ result });
}));

// POST /api/ai/quiz
router.post("/ai/quiz", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text context is required to generate a quiz." });
  }

  const quiz = await generateQuiz(text);
  res.json({ quiz });
}));

// POST /api/ai/flashcards
router.post("/ai/flashcards", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text context is required to generate flashcards." });
  }

  const flashcards = await generateFlashcards(text);
  res.json({ flashcards });
}));

// =========================================================================
// GLOBAL SEARCH & DASHBOARD STATS
// =========================================================================

// GET /api/search/global?q=...
router.get("/search/global", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const query = (req.query.q as string || "").trim().toLowerCase();

  if (!query) {
    return res.json({ notes: [], links: [], pdfs: [], collections: [] });
  }

  // Gather everything for user
  const [notes, links, pdfs, collections] = await Promise.all([
    NoteRepo.findByUserId(userId),
    LinkRepo.findByUserId(userId),
    PdfRepo.findByUserId(userId),
    CollectionRepo.findByUserId(userId)
  ]);

  // Filter notes
  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(query) || 
    n.content.toLowerCase().includes(query) ||
    n.tags.some(t => t.toLowerCase().includes(query))
  );

  // Filter links
  const filteredLinks = links.filter(l => 
    l.title.toLowerCase().includes(query) || 
    l.url.toLowerCase().includes(query) ||
    l.tags.some(t => t.toLowerCase().includes(query))
  );

  // Filter pdfs
  const filteredPdfs = pdfs.filter(p => 
    p.name.toLowerCase().includes(query) || 
    (p.textMetadata && p.textMetadata.toLowerCase().includes(query))
  );

  // Filter collections
  const filteredCollections = collections.filter(c => 
    c.name.toLowerCase().includes(query) || 
    (c.description && c.description.toLowerCase().includes(query))
  );

  res.json({
    notes: filteredNotes,
    links: filteredLinks,
    pdfs: filteredPdfs,
    collections: filteredCollections
  });
}));

// GET /api/dashboard/stats
router.get("/dashboard/stats", authMiddleware, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;

  const [notes, links, pdfs, collections, chats] = await Promise.all([
    NoteRepo.findByUserId(userId),
    LinkRepo.findByUserId(userId),
    PdfRepo.findByUserId(userId),
    CollectionRepo.findByUserId(userId),
    ChatRepo.findByUserId(userId)
  ]);

  // Count active tags
  const tagsSet = new Set<string>();
  notes.forEach(n => n.tags.forEach(t => tagsSet.add(t.toLowerCase())));
  links.forEach(l => l.tags.forEach(t => tagsSet.add(t.toLowerCase())));

  // Calculate stats
  const totalNotes = notes.length;
  const totalLinks = links.length;
  const totalPdfs = pdfs.length;
  const totalCollections = collections.length;
  const pinnedNotesCount = notes.filter(n => n.pinned).length;
  const favoriteNotesCount = notes.filter(n => n.favorite).length;

  // Compile recent activities list (sorted by time)
  const activities: any[] = [];

  notes.slice(-3).forEach(n => {
    activities.push({
      type: "note",
      action: "Created/Updated Note",
      title: n.title,
      time: n.updatedAt || n.createdAt
    });
  });

  links.slice(-3).forEach(l => {
    activities.push({
      type: "link",
      action: "Saved Link",
      title: l.title,
      time: l.createdAt
    });
  });

  pdfs.slice(-3).forEach(p => {
    activities.push({
      type: "pdf",
      action: "Indexed PDF Document",
      title: p.name,
      time: p.createdAt
    });
  });

  // Sort activities newest first
  activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  res.json({
    totals: {
      notes: totalNotes,
      links: totalLinks,
      pdfs: totalPdfs,
      collections: totalCollections,
      tags: tagsSet.size,
      chats: chats.length
    },
    meta: {
      pinnedNotes: pinnedNotesCount,
      favoriteNotes: favoriteNotesCount,
    },
    recentActivity: activities.slice(0, 5)
  });
}));

export default router;
