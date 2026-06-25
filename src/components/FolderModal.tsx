import React, { useState } from "react";
import { X, Folder, AlignLeft, Loader2 } from "lucide-react";
import { api } from "../services/api.js";
import { toast } from "sonner";

interface FolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export const FolderModal: React.FC<FolderModalProps> = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("📂");
  const [loading, setLoading] = useState(false);

  const iconsList = ["📁", "📂", "⚛️", "🤖", "💼", "🎓", "🚀", "💡", "🔑", "🏆", "🌟", "📚", "🧬", "🧘"];

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a folder name.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/collections", {
        name: name.trim(),
        description: description.trim() || undefined,
        icon
      });
      toast.success(`Folder "${name}" created successfully!`);
      setName("");
      setDescription("");
      setIcon("📂");
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to create folder.");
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
            <Folder className="w-4 h-4 text-electric-purple" />
            <span>Create Folder Category</span>
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Folder Name</label>
            <input
              type="text"
              required
              maxLength={20}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="React, AI, Placement Prep, Projects, Personal..."
              className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-gray-600"
            />
          </div>

          {/* Icon picker list */}
          <div>
            <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Select Cover Icon</label>
            <div className="grid grid-cols-7 gap-2">
              {iconsList.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`py-2 text-lg rounded-xl border transition-all ${
                    icon === ic 
                      ? "bg-electric-purple/10 border-electric-purple text-white scale-110" 
                      : "bg-white/5 border-transparent text-gray-400 hover:bg-white/10"
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Description (Optional)</label>
            <div className="relative">
              <AlignLeft className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Folder description or learning syllabus..."
                rows={3}
                className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-10 pr-4 py-2 text-sm transition-all placeholder-gray-600 resize-none"
              ></textarea>
            </div>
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
              className="bg-gradient-to-r from-electric-purple to-neon-cyan hover:opacity-90 text-white rounded-xl px-5 py-2 text-xs font-semibold transition-all flex items-center gap-1.5 shadow-lg glow-purple disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <span>Create Folder</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
