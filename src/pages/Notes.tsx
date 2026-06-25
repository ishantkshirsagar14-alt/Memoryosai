import React, { useState, useEffect } from "react";
import { 
  FileText, 
  Search, 
  Plus, 
  Bookmark, 
  Star, 
  Archive, 
  Trash2, 
  Edit3, 
  Tag, 
  Folder,
  Pin,
  Sparkles,
  Loader2
} from "lucide-react";
import { api } from "../services/api.js";
import { toast } from "sonner";

interface NotesProps {
  onOpenNote: (noteId?: string | null) => void;
  collections: any[];
}

export const Notes: React.FC<NotesProps> = ({ onOpenNote, collections }) => {
  const [notes, setNotes] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<string>("");
  const [tab, setTab] = useState<"active" | "archived">("active");
  const [loading, setLoading] = useState(true);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await api.get("/notes");
      setNotes(res.data);
    } catch (err) {
      toast.error("Failed to load notes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    try {
      await api.delete(`/notes/${id}`);
      toast.success("Note deleted.");
      fetchNotes();
    } catch (err) {
      toast.error("Failed to delete note.");
    }
  };

  const togglePin = async (note: any, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.put(`/notes/${note._id}`, { pinned: !note.pinned });
      toast.success(note.pinned ? "Unpinned note." : "Pinned note.");
      fetchNotes();
    } catch (err) {
      toast.error("Failed to update note.");
    }
  };

  const toggleStar = async (note: any, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.put(`/notes/${note._id}`, { favorite: !note.favorite });
      toast.success(note.favorite ? "Removed from favorites." : "Added to favorites.");
      fetchNotes();
    } catch (err) {
      toast.error("Failed to update note.");
    }
  };

  const toggleArchive = async (note: any, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.put(`/notes/${note._id}`, { archived: !note.archived });
      toast.success(note.archived ? "Restored note." : "Archived note.");
      fetchNotes();
    } catch (err) {
      toast.error("Failed to update note.");
    }
  };

  // Compile all unique tags
  const allTags = Array.from(
    new Set(notes.flatMap((n) => n.tags || []))
  );

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    // Tab filter
    if (tab === "active" && n.archived) return false;
    if (tab === "archived" && !n.archived) return false;

    // Search filter
    if (search.trim()) {
      const s = search.toLowerCase();
      const matchTitle = n.title.toLowerCase().includes(s);
      const matchContent = n.content.toLowerCase().includes(s);
      const matchTags = n.tags?.some((t: string) => t.toLowerCase().includes(s));
      if (!matchTitle && !matchContent && !matchTags) return false;
    }

    // Tag filter
    if (selectedTag && !n.tags?.includes(selectedTag)) return false;

    // Folder filter
    if (selectedFolder && n.collectionId !== selectedFolder) return false;

    return true;
  });

  // Sort notes: pinned first, then newest first
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
  });

  return (
    <div className="space-y-6 p-6">
      
      {/* Search and control header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#07070d] border border-white/5 rounded-2xl p-4 shadow-xl">
        {/* Tab Controls */}
        <div className="flex bg-black/40 p-1.5 rounded-xl border border-white/5">
          <button
            onClick={() => { setTab("active"); setSelectedTag(null); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold font-display transition-all ${
              tab === "active" ? "bg-electric-purple text-white shadow" : "text-gray-400 hover:text-white"
            }`}
          >
            Active Notebook
          </button>
          <button
            onClick={() => { setTab("archived"); setSelectedTag(null); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold font-display transition-all ${
              tab === "archived" ? "bg-electric-purple text-white shadow" : "text-gray-400 hover:text-white"
            }`}
          >
            Archived Vault
          </button>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Folder Select filter */}
          <select
            value={selectedFolder}
            onChange={(e) => setSelectedFolder(e.target.value)}
            className="bg-white/5 border border-white/10 hover:border-white/15 focus:outline-none text-white rounded-xl px-3 py-2 text-xs transition-all appearance-none"
          >
            <option value="">All Folders</option>
            {collections.map((c) => (
              <option key={c._id} value={c._id}>📁 {c.name}</option>
            ))}
          </select>

          {/* Search Field */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search notes content..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-9 pr-4 py-2 text-xs transition-all placeholder-gray-600 w-48 md:w-60"
            />
          </div>

          {/* Add triggers */}
          <button
            onClick={() => onOpenNote()}
            className="px-4 py-2 bg-electric-purple text-white text-xs font-semibold rounded-xl hover:opacity-90 transition-all flex items-center gap-1.5 shadow glow-purple"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Note</span>
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left column: Tag filters cloud (hidden if no tags exist) */}
        {allTags.length > 0 && (
          <div className="lg:col-span-1 glass-panel border border-white/5 rounded-2xl p-5 space-y-4 h-fit">
            <div className="flex items-center gap-2 text-xs font-semibold text-white uppercase font-mono tracking-wider">
              <Tag className="w-3.5 h-3.5 text-neon-cyan" />
              <span>Index Tags</span>
            </div>

            <div className="flex flex-wrap lg:flex-col gap-1.5">
              <button
                onClick={() => setSelectedTag(null)}
                className={`text-left px-3 py-1.5 rounded-xl text-xs font-mono transition-all flex justify-between items-center ${
                  selectedTag === null 
                    ? "bg-neon-cyan/10 border border-neon-cyan text-neon-cyan" 
                    : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
                }`}
              >
                <span>#all_tags</span>
                <span className="text-[10px] bg-black/40 px-1.5 rounded text-gray-400 font-mono">
                  {notes.length}
                </span>
              </button>

              {allTags.map((tag) => {
                const tagCount = notes.filter((n) => n.tags?.includes(tag)).length;
                return (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`text-left px-3 py-1.5 rounded-xl text-xs font-mono transition-all flex justify-between items-center ${
                      selectedTag === tag 
                        ? "bg-neon-cyan/10 border border-neon-cyan text-neon-cyan" 
                        : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
                    }`}
                  >
                    <span>#{tag}</span>
                    <span className="text-[10px] bg-black/40 px-1.5 rounded text-gray-400 font-mono">
                      {tagCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Right column: Notes grid */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 ${allTags.length > 0 ? "lg:col-span-3" : "lg:col-span-4"} gap-4`}>
          {loading ? (
            <div className="col-span-full flex flex-col items-center justify-center py-20 gap-3 text-gray-500">
              <Loader2 className="w-8 h-8 text-neon-cyan animate-spin" />
              <p className="font-mono text-xs uppercase tracking-wider">Sourcing notebooks...</p>
            </div>
          ) : sortedNotes.length === 0 ? (
            <div className="col-span-full glass-panel border border-white/5 rounded-2xl p-12 text-center text-gray-500 space-y-4">
              <FileText className="w-12 h-12 text-electric-purple mx-auto animate-pulse" />
              <div>
                <p className="text-sm font-semibold text-white">No Notes Found</p>
                <p className="text-xs max-w-xs mx-auto mt-1 leading-relaxed">
                  There are no notes matching your current criteria in this vault. Click "Create Note" to write your first entry!
                </p>
              </div>
            </div>
          ) : (
            sortedNotes.map((note) => {
              const matchedFolder = collections.find((c) => c._id === note.collectionId);
              return (
                <div
                  key={note._id}
                  onClick={() => onOpenNote(note._id)}
                  className="glass-panel border border-white/5 p-5 rounded-2xl hover:border-white/10 transition-all flex flex-col justify-between group cursor-pointer relative"
                >
                  {/* Pin overlay */}
                  {note.pinned && (
                    <div className="absolute top-3 left-3 text-neon-cyan" title="Pinned Note">
                      <Pin className="w-3.5 h-3.5 rotate-45 fill-neon-cyan" />
                    </div>
                  )}

                  {/* Top Header tools */}
                  <div className="flex items-start justify-between mb-4">
                    <span className="text-[10px] font-semibold text-electric-purple uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-electric-purple" />
                      <span>{matchedFolder ? matchedFolder.name : "Unassigned"}</span>
                    </span>

                    {/* Quick utilities */}
                    <div className="flex gap-1.5">
                      <button
                        onClick={(e) => togglePin(note, e)}
                        className={`p-1.5 hover:bg-white/5 rounded-lg border border-transparent transition-all hover:text-white ${
                          note.pinned ? "text-neon-cyan" : "text-gray-500"
                        }`}
                        title="Pin Note"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => toggleStar(note, e)}
                        className={`p-1.5 hover:bg-white/5 rounded-lg border border-transparent transition-all hover:text-white ${
                          note.favorite ? "text-neon-orange" : "text-gray-500"
                        }`}
                        title="Star Note"
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => toggleArchive(note, e)}
                        className={`p-1.5 hover:bg-white/5 rounded-lg border border-transparent transition-all hover:text-white ${
                          note.archived ? "text-electric-purple" : "text-gray-500"
                        }`}
                        title={note.archived ? "Restore Note" : "Archive Note"}
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(note._id, e)}
                        className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded-lg border border-transparent transition-all"
                        title="Delete Note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Body Title & Text preview */}
                  <div className="space-y-1 mb-4">
                    <h4 className="text-sm font-semibold text-white truncate group-hover:text-neon-cyan transition-colors">
                      {note.title}
                    </h4>
                    <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">
                      {note.content || "Empty content draft..."}
                    </p>
                  </div>

                  {/* Tags list */}
                  {note.tags && note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {note.tags.slice(0, 3).map((tag: string) => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono text-gray-400 bg-white/5 border border-white/5 px-2 py-0.5 rounded"
                        >
                          #{tag}
                        </span>
                      ))}
                      {note.tags.length > 3 && (
                        <span className="text-[10px] font-mono text-gray-500 bg-white/5 px-1 py-0.5 rounded">
                          +{note.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
