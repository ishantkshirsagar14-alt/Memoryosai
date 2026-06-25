import React, { useState } from "react";
import { X, Globe, Link2, Folder, Plus, Tag, Loader2 } from "lucide-react";
import { api } from "../services/api.js";
import { toast } from "sonner";

interface LinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  collections: any[];
}

export const LinkModal: React.FC<LinkModalProps> = ({ isOpen, onClose, onSave, collections }) => {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [autoTag, setAutoTag] = useState(false);
  const [loading, setLoading] = useState(false);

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      toast.error("Please enter a URL.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/links", {
        url,
        title: title || undefined,
        collectionId: collectionId || null,
        tags,
        autoTag
      });
      toast.success("Resource bookmark saved successfully!");
      onSave();
      // Reset form
      setUrl("");
      setTitle("");
      setCollectionId("");
      setTags([]);
      setAutoTag(false);
      onClose();
    } catch (err) {
      toast.error("Failed to save bookmark link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#07070d] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-black/20">
          <h3 className="font-display font-semibold text-white flex items-center gap-2">
            <Link2 className="w-4 h-4 text-neon-cyan" />
            <span>Save Link Bookmark</span>
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4">
          {/* URL Input */}
          <div>
            <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Resource URL</label>
            <div className="relative">
              <Globe className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/facebook/react, https://youtube.com/..."
                className="w-full bg-white/5 border border-white/10 focus:border-neon-cyan/50 focus:outline-none text-white rounded-xl pl-10 pr-4 py-2.5 text-sm transition-all placeholder-gray-600"
              />
            </div>
          </div>

          {/* Title Input */}
          <div>
            <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Custom Title (Optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Leave empty to auto-derive from URL"
              className="w-full bg-white/5 border border-white/10 focus:border-neon-cyan/50 focus:outline-none text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-gray-600"
            />
          </div>

          {/* Folder Category Select */}
          <div>
            <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Folder Category</label>
            <div className="relative">
              <Folder className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-neon-cyan/50 focus:outline-none text-white rounded-xl pl-10 pr-4 py-2.5 text-sm transition-all appearance-none"
              >
                <option value="">No Folder (Unassigned)</option>
                {collections.map((c) => (
                  <option key={c._id} value={c._id}>
                    📁 {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tags list manager */}
          <div>
            <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Bookmark Tags</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="study, cheat-sheet, api..."
                  className="w-full bg-white/5 border border-white/10 focus:border-neon-cyan/50 focus:outline-none text-white rounded-xl pl-9 pr-4 py-2 text-xs transition-all placeholder-gray-600"
                />
              </div>
              <button
                type="button"
                onClick={handleAddTag}
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl px-3 py-2 text-xs transition-all flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {/* Render Chips */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 bg-white/5 border border-white/10 px-2 py-0.5 rounded text-xs font-mono text-gray-300"
                  >
                    <span>#{t}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      className="text-gray-500 hover:text-white transition-all ml-0.5 text-[9px]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Smart AI Tagging Option */}
          <div className="flex items-center justify-between p-3 border border-neon-cyan/20 rounded-xl bg-neon-cyan/5">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-ping"></span>
              <div>
                <p className="text-xs font-semibold text-white">AI Automated Tagging</p>
                <p className="text-[10px] text-gray-400">Gemini will auto-tag link upon saving</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoTag}
                onChange={() => setAutoTag(!autoTag)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:bg-neon-cyan peer-checked:bg-neon-cyan/20"></div>
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t border-white/5 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="bg-white/5 hover:bg-white/10 border border-white/5 text-white rounded-xl px-4 py-2 text-xs font-semibold transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-electric-purple to-neon-cyan hover:opacity-90 text-white rounded-xl px-5 py-2 text-xs font-semibold transition-all flex items-center gap-1.5 shadow-lg glow-cyan disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Bookmark</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
