import React, { useState, useEffect } from "react";
import { 
  X, 
  Sparkles, 
  Bookmark, 
  Star, 
  Archive, 
  Plus, 
  Tag, 
  Sparkle,
  BookOpen,
  ArrowRight,
  ClipboardCopy,
  Loader2
} from "lucide-react";
import { api } from "../services/api.js";
import { toast } from "sonner";

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  noteId?: string | null;
  onSave: () => void;
  collections: any[];
}

export const NoteModal: React.FC<NoteModalProps> = ({ isOpen, onClose, noteId, onSave, collections }) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [pinned, setPinned] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [archived, setArchived] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");

  const [aiLoading, setAiLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [aiResult, setAiResult] = useState("");

  // Load note data if noteId is provided
  useEffect(() => {
    if (isOpen && noteId) {
      const fetchNote = async () => {
        try {
          const res = await api.get(`/notes`);
          const note = res.data.find((n: any) => n._id === noteId);
          if (note) {
            setTitle(note.title);
            setContent(note.content);
            setCollectionId(note.collectionId || "");
            setPinned(note.pinned);
            setFavorite(note.favorite);
            setArchived(note.archived);
            setTags(note.tags || []);
          }
        } catch (err) {
          toast.error("Failed to load note.");
        }
      };
      fetchNote();
    } else if (isOpen) {
      // Reset form
      setTitle("");
      setContent("");
      setCollectionId("");
      setPinned(false);
      setFavorite(false);
      setArchived(false);
      setTags([]);
      setAiResult("");
    }
  }, [isOpen, noteId]);

  if (!isOpen) return null;

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = newTag.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
    }
    setNewTag("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error("Please enter a note title.");
      return;
    }
    setSaveLoading(true);
    try {
      const payload = {
        title,
        content,
        collectionId: collectionId || null,
        pinned,
        favorite,
        archived,
        tags,
      };

      if (noteId) {
        await api.put(`/notes/${noteId}`, payload);
        toast.success("Note updated successfully!");
      } else {
        await api.post("/notes", payload);
        toast.success("Note created successfully!");
      }
      onSave();
      onClose();
    } catch (err) {
      toast.error("Failed to save note.");
    } finally {
      setSaveLoading(false);
    }
  };

  // Run Gemini AI Enhancer Tasks
  const handleAiAction = async (style: "summary" | "rewrite" | "explain") => {
    if (!content.trim() || content.length < 10) {
      toast.error("Please enter at least some content in the note for AI analysis.");
      return;
    }
    setAiLoading(true);
    setAiResult("");
    try {
      const res = await api.post("/ai/summarize", { text: content, style });
      setAiResult(res.data.result);
      toast.success("AI Synthesis complete!");
    } catch (err) {
      toast.error("AI enhancement request failed.");
    } finally {
      setAiLoading(false);
    }
  };

  // Auto Generate Smart Tags
  const handleAutoTag = async () => {
    if (!content.trim() || content.length < 10) {
      toast.error("Please enter content to generate tags.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await api.post("/ai/summarize", { text: `${title} ${content}`, style: "summary" });
      // Request tag generator directly
      const tagRes = await api.post("/notes", { 
        title: "temp", 
        content: `${title} ${content}`, 
        autoTag: true 
      });
      if (tagRes.data && tagRes.data.tags && tagRes.data.tags.length > 0) {
        // Merge generated tags
        const merged = Array.from(new Set([...tags, ...tagRes.data.tags]));
        setTags(merged);
        toast.success("Generated smart tags automatically!");
        // Delete temporary note
        await api.delete(`/notes/${tagRes.data._id}`);
      } else {
        toast.info("No clear keywords identified for tagging.");
      }
    } catch (err) {
      toast.error("Failed to auto-generate tags.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAiText = () => {
    if (aiResult) {
      setContent(content + "\n\n" + aiResult);
      setAiResult("");
      toast.success("AI output appended to note!");
    }
  };

  const handleCopyAiText = () => {
    navigator.clipboard.writeText(aiResult);
    toast.success("Copied AI output to clipboard!");
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl h-[90vh] bg-[#07070d] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-black/20">
          <h3 className="font-display font-semibold text-white">
            {noteId ? "Edit Note" : "Create New Note"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Main Content (Split Screen) */}
        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-white/5">
          
          {/* Left Side: Note Editor */}
          <div className="flex-1 p-6 space-y-4 overflow-y-auto">
            {/* Title */}
            <div>
              <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Note Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Physics II Formulas, Placement Prep, React Architecture..."
                className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-gray-600"
              />
            </div>

            {/* Folder Select & Toggle Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Folder Category</label>
                <select
                  value={collectionId}
                  onChange={(e) => setCollectionId(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl px-3 py-2.5 text-sm transition-all appearance-none"
                >
                  <option value="">Unassigned (No Folder)</option>
                  {collections.map((c) => (
                    <option key={c._id} value={c._id}>
                      📁 {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Toggles */}
              <div className="flex items-center gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setPinned(!pinned)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                    pinned 
                      ? "bg-neon-cyan/10 border-neon-cyan text-neon-cyan" 
                      : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Pin</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFavorite(!favorite)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                    favorite 
                      ? "bg-neon-orange/10 border-neon-orange text-neon-orange" 
                      : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>Star</span>
                </button>

                <button
                  type="button"
                  onClick={() => setArchived(!archived)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                    archived 
                      ? "bg-purple-950/20 border-electric-purple text-electric-purple" 
                      : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
                  }`}
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Archive</span>
                </button>
              </div>
            </div>

            {/* Content Field */}
            <div>
              <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Note Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your notes here using text, formulas, or markdown..."
                rows={10}
                className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl p-4 text-sm transition-all placeholder-gray-600 font-sans leading-relaxed resize-none"
              ></textarea>
            </div>

            {/* Tag Manager */}
            <div>
              <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Tags & Keywords</label>
              <form onSubmit={handleAddTag} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="react, algorithm, prep, mid-terms..."
                    className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-9 pr-4 py-2 text-xs transition-all placeholder-gray-600"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl px-3 py-2 text-xs transition-all flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>

              {/* Tag Chips list */}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg text-xs font-mono text-gray-300"
                    >
                      <span>#{t}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(t)}
                        className="text-gray-500 hover:text-white transition-all ml-0.5 text-[10px]"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Side: AI Cognitive Assistant Panel */}
          <div className="w-full md:w-80 bg-black/40 p-6 flex flex-col overflow-y-auto space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="w-4.5 h-4.5 text-neon-cyan animate-pulse" />
              <span>AI Cognitive Tools</span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Use Gemini intelligence to summarize notes, translate drafts, explain complex systems, or auto-extract descriptive study tags.
            </p>

            {/* AI Action Triggers */}
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => handleAiAction("summary")}
                className="flex items-center justify-between w-full px-3 py-2 bg-gradient-to-r from-electric-purple/10 to-neon-cyan/5 hover:from-electric-purple/20 hover:to-neon-cyan/10 border border-white/5 hover:border-white/15 text-white rounded-xl text-xs font-semibold transition-all"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-electric-purple" />
                  <span>Generate Summary</span>
                </span>
                <ArrowRight className="w-3 h-3 text-gray-500" />
              </button>

              <button
                type="button"
                disabled={aiLoading}
                onClick={() => handleAiAction("rewrite")}
                className="flex items-center justify-between w-full px-3 py-2 bg-gradient-to-r from-electric-purple/10 to-neon-cyan/5 hover:from-electric-purple/20 hover:to-neon-cyan/10 border border-white/5 hover:border-white/15 text-white rounded-xl text-xs font-semibold transition-all"
              >
                <span className="flex items-center gap-2">
                  <Sparkle className="w-3.5 h-3.5 text-neon-cyan" />
                  <span>Polish & Rewrite</span>
                </span>
                <ArrowRight className="w-3 h-3 text-gray-500" />
              </button>

              <button
                type="button"
                disabled={aiLoading}
                onClick={() => handleAiAction("explain")}
                className="flex items-center justify-between w-full px-3 py-2 bg-gradient-to-r from-electric-purple/10 to-neon-cyan/5 hover:from-electric-purple/20 hover:to-neon-cyan/10 border border-white/5 hover:border-white/15 text-white rounded-xl text-xs font-semibold transition-all"
              >
                <span className="flex items-center gap-2">
                  <Star className="w-3.5 h-3.5 text-neon-orange" />
                  <span>Explain Core Concepts</span>
                </span>
                <ArrowRight className="w-3 h-3 text-gray-500" />
              </button>

              <button
                type="button"
                disabled={aiLoading}
                onClick={handleAutoTag}
                className="flex items-center justify-between w-full px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 text-gray-200 rounded-xl text-xs font-semibold transition-all"
              >
                <span className="flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-green-400" />
                  <span>Generate Smart Tags</span>
                </span>
                <ArrowRight className="w-3 h-3 text-gray-500" />
              </button>
            </div>

            {/* AI Result Box */}
            {aiLoading && (
              <div className="flex flex-col items-center justify-center py-8 gap-2 text-gray-400 border border-white/5 rounded-xl bg-black/20">
                <Loader2 className="w-5 h-5 text-neon-cyan animate-spin" />
                <span className="text-[10px] font-mono tracking-widest uppercase">Consulting AI Index...</span>
              </div>
            )}

            {aiResult && (
              <div className="border border-electric-purple/30 rounded-xl bg-electric-purple/5 p-4 space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-electric-purple uppercase tracking-wider font-mono">
                    Gemini Intelligence
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={handleCopyAiText}
                      className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded transition-all"
                      title="Copy Output"
                    >
                      <ClipboardCopy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleApplyAiText}
                      className="text-neon-cyan hover:text-white font-mono text-[10px] bg-neon-cyan/10 px-1.5 py-0.5 rounded border border-neon-cyan/20 transition-all"
                    >
                      Apply
                    </button>
                  </div>
                </div>
                <div className="text-xs text-gray-300 leading-relaxed font-sans overflow-y-auto max-h-48 whitespace-pre-wrap">
                  {aiResult}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-white/5 bg-black/40 flex justify-between items-center">
          <p className="text-[10px] text-gray-500 font-mono">
            *AI tools run asynchronously via Gemini.
          </p>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="bg-white/5 hover:bg-white/10 border border-white/5 text-white rounded-xl px-4 py-2 text-sm font-semibold transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saveLoading}
              className="relative overflow-hidden bg-gradient-to-r from-electric-purple to-neon-cyan hover:opacity-90 text-white rounded-xl px-5 py-2 text-sm font-semibold transition-all flex items-center gap-1 shadow-lg glow-purple disabled:opacity-50"
            >
              {saveLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Note</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
