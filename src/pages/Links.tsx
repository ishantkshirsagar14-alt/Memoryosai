import React, { useState, useEffect } from "react";
import { 
  Link2, 
  Search, 
  Plus, 
  Trash2, 
  ExternalLink, 
  Globe, 
  Video, 
  Github, 
  FileCode, 
  BookOpen, 
  Tag,
  Loader2
} from "lucide-react";
import { api } from "../services/api.js";
import { toast } from "sonner";

interface LinksProps {
  onOpenLink: () => void;
  collections: any[];
}

export const Links: React.FC<LinksProps> = ({ onOpenLink, collections }) => {
  const [links, setLinks] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  const categories = ["All", "Website", "YouTube", "GitHub", "Documentation", "Blog", "Other"];

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const res = await api.get("/links");
      setLinks(res.data);
    } catch (err) {
      toast.error("Failed to load bookmark links.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this bookmark?")) return;
    try {
      await api.delete(`/links/${id}`);
      toast.success("Bookmark removed.");
      fetchLinks();
    } catch (err) {
      toast.error("Failed to delete link.");
    }
  };

  // Get Category Icon
  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "YouTube":
        return <Video className="w-4 h-4 text-red-400" />;
      case "GitHub":
        return <Github className="w-4 h-4 text-gray-300" />;
      case "Documentation":
        return <FileCode className="w-4 h-4 text-neon-cyan" />;
      case "Blog":
        return <BookOpen className="w-4 h-4 text-green-400" />;
      default:
        return <Globe className="w-4 h-4 text-electric-purple" />;
    }
  };

  // Filter links
  const filteredLinks = links.filter((l) => {
    // Category Filter
    if (selectedCategory !== "All" && l.category !== selectedCategory) return false;

    // Search Filter
    if (search.trim()) {
      const s = search.toLowerCase();
      const matchTitle = l.title.toLowerCase().includes(s);
      const matchUrl = l.url.toLowerCase().includes(s);
      const matchTags = l.tags?.some((t: string) => t.toLowerCase().includes(s));
      if (!matchTitle && !matchUrl && !matchTags) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6 p-6">
      
      {/* Search and Category Control Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-[#07070d] border border-white/5 rounded-2xl p-4 shadow-xl">
        {/* Category Tab buttons */}
        <div className="flex flex-wrap bg-black/40 p-1.5 rounded-xl border border-white/5 gap-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-display transition-all ${
                selectedCategory === cat 
                  ? "bg-neon-cyan text-black shadow" 
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search bookmarks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white/5 border border-white/10 focus:border-neon-cyan/50 focus:outline-none text-white rounded-xl pl-9 pr-4 py-2 text-xs transition-all placeholder-gray-600 w-full sm:w-60"
            />
          </div>

          <button
            onClick={onOpenLink}
            className="px-4 py-2 bg-neon-cyan text-black text-xs font-semibold rounded-xl hover:opacity-90 transition-all flex items-center gap-1.5 shadow glow-cyan shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save Link</span>
          </button>
        </div>
      </div>

      {/* Bookmarks Grid list */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-gray-500">
          <Loader2 className="w-8 h-8 text-neon-cyan animate-spin" />
          <p className="font-mono text-xs uppercase tracking-wider">Syncing external bookmarks...</p>
        </div>
      ) : filteredLinks.length === 0 ? (
        <div className="glass-panel border border-white/5 rounded-2xl p-12 text-center text-gray-500 space-y-4">
          <Link2 className="w-12 h-12 text-neon-cyan mx-auto animate-pulse" />
          <div>
            <p className="text-sm font-semibold text-white">No Bookmarks Saved</p>
            <p className="text-xs max-w-xs mx-auto mt-1 leading-relaxed">
              No saved bookmarks match your current categorization. Save your first website, GitHub project, or YouTube link to build your library!
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLinks.map((link) => {
            const matchedFolder = collections.find((c) => c._id === link.collectionId);
            return (
              <div
                key={link._id}
                className="glass-panel border border-white/5 p-5 rounded-2xl hover:border-white/10 transition-all flex flex-col justify-between group relative"
              >
                {/* Header detail */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] bg-white/5 border border-white/5 text-gray-400 px-2 py-0.5 rounded flex items-center gap-1.5 font-mono">
                    {getCategoryIcon(link.category)}
                    <span>{link.category}</span>
                  </span>

                  {/* Delete button */}
                  <button
                    onClick={() => handleDelete(link._id)}
                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded-lg transition-all"
                    title="Remove Bookmark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Body Details */}
                <div className="space-y-1 mb-4">
                  <h4 className="text-sm font-semibold text-white group-hover:text-neon-cyan transition-all line-clamp-1">
                    {link.title}
                  </h4>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-neon-cyan/70 hover:text-neon-cyan font-mono truncate max-w-full"
                  >
                    <span className="truncate">{link.url}</span>
                    <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                  </a>
                </div>

                {/* Tags & Folders section */}
                <div className="flex justify-between items-center pt-3 border-t border-white/5">
                  <span className="text-[9px] text-gray-500 font-mono">
                    📁 {matchedFolder ? matchedFolder.name : "Unassigned"}
                  </span>

                  {/* Render Tags (slice to 2) */}
                  {link.tags && link.tags.length > 0 && (
                    <div className="flex gap-1">
                      {link.tags.slice(0, 2).map((t: string) => (
                        <span
                          key={t}
                          className="text-[9px] font-mono text-gray-400 bg-white/5 px-1.5 py-0.5 rounded"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
