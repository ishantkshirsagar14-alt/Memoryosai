import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Search, 
  X, 
  FileText, 
  Link2, 
  FileCode, 
  Folder, 
  Sparkles, 
  ArrowRight,
  ExternalLink
} from "lucide-react";
import { api } from "../services/api.js";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenNote?: (noteId: string) => void;
}

export const GlobalSearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onOpenNote }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{
    notes: any[];
    links: any[];
    pdfs: any[];
    collections: any[];
  }>({ notes: [], links: [], pdfs: [], collections: [] });
  const [loading, setLoading] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Listen for escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Handle outside click to close
  const handleOutsideClick = (e: React.MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  // Fetch search results on typing
  useEffect(() => {
    const fetchResults = async () => {
      if (!query.trim()) {
        setResults({ notes: [], links: [], pdfs: [], collections: [] });
        return;
      }
      setLoading(true);
      try {
        const res = await api.get(`/search/global?q=${encodeURIComponent(query)}`);
        setResults({
          notes: res.data.notes || [],
          links: res.data.links || [],
          pdfs: res.data.pdfs || [],
          collections: res.data.collections || [],
        });
      } catch (err) {
        console.error("Global search failed", err);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchResults();
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  if (!isOpen) return null;

  const totalResults =
    results.notes.length +
    results.links.length +
    results.pdfs.length +
    results.collections.length;

  const handleItemClick = (type: string, id: string, extra?: string) => {
    onClose();
    setQuery("");
    if (type === "note") {
      if (onOpenNote) {
        onOpenNote(id);
      } else {
        navigate("/notes");
      }
    } else if (type === "link") {
      if (extra) window.open(extra, "_blank", "noopener,noreferrer");
    } else if (type === "pdf") {
      navigate("/pdfs");
    } else if (type === "collection") {
      navigate("/folders");
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-start justify-center pt-20 px-4"
      onClick={handleOutsideClick}
    >
      <div
        ref={modalRef}
        className="w-full max-w-2xl bg-[#090911] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Search Input Box */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-white/5 bg-black/25">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Type to search notes, links, indexed PDFs, folders..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 text-base"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="text-[10px] bg-white/5 text-gray-400 border border-white/10 px-2 py-1 rounded font-mono">
            ESC
          </span>
        </div>

        {/* Search Results Area */}
        <div className="max-h-[400px] overflow-y-auto p-4 space-y-4">
          {loading && (
            <div className="flex flex-col items-center justify-center py-10 gap-3 text-gray-400">
              <div className="w-6 h-6 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-mono">Searching cognitive index...</p>
            </div>
          )}

          {!query && (
            <div className="text-center py-12 text-gray-500 space-y-2">
              <Sparkles className="w-8 h-8 text-electric-purple mx-auto animate-pulse" />
              <p className="text-sm font-medium text-gray-400">MemoryOS Global Search</p>
              <p className="text-xs max-w-sm mx-auto">
                Search instantly across all saved notes, websites, uploaded documents, tags, and folders in your knowledge vault.
              </p>
            </div>
          )}

          {query && !loading && totalResults === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-sm">No results match "{query}"</p>
              <p className="text-xs mt-1">Double check spelling or try a different keyword.</p>
            </div>
          )}

          {query && !loading && totalResults > 0 && (
            <div className="space-y-4">
              {/* Category: Notes */}
              {results.notes.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-electric-purple font-mono uppercase tracking-wider mb-2">
                    Notes ({results.notes.length})
                  </h3>
                  <div className="space-y-1">
                    {results.notes.map((note) => (
                      <button
                        key={note._id}
                        onClick={() => handleItemClick("note", note._id)}
                        className="w-full text-left flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 transition-all group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-1.5 bg-electric-purple/10 text-electric-purple rounded-lg">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">{note.title}</p>
                            <p className="text-xs text-gray-500 truncate mt-0.5">{note.content}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Category: Links */}
              {results.links.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-neon-cyan font-mono uppercase tracking-wider mb-2">
                    Saved Links ({results.links.length})
                  </h3>
                  <div className="space-y-1">
                    {results.links.map((link) => (
                      <button
                        key={link._id}
                        onClick={() => handleItemClick("link", link._id, link.url)}
                        className="w-full text-left flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 transition-all group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-1.5 bg-neon-cyan/10 text-neon-cyan rounded-lg">
                            <Link2 className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">{link.title}</p>
                            <p className="text-xs text-gray-500 truncate font-mono mt-0.5">{link.url}</p>
                          </div>
                        </div>
                        <ExternalLink className="w-4 h-4 text-gray-500 opacity-0 group-hover:opacity-100 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Category: PDFs */}
              {results.pdfs.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-neon-orange font-mono uppercase tracking-wider mb-2">
                    Indexed Documents ({results.pdfs.length})
                  </h3>
                  <div className="space-y-1">
                    {results.pdfs.map((pdf) => (
                      <button
                        key={pdf._id}
                        onClick={() => handleItemClick("pdf", pdf._id)}
                        className="w-full text-left flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 transition-all group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-1.5 bg-neon-orange/10 text-neon-orange rounded-lg">
                            <FileCode className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">{pdf.name}</p>
                            <p className="text-xs text-gray-500 truncate mt-0.5">PDF Study Suite</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Category: Folders */}
              {results.collections.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-green-400 font-mono uppercase tracking-wider mb-2">
                    Folders ({results.collections.length})
                  </h3>
                  <div className="space-y-1">
                    {results.collections.map((col) => (
                      <button
                        key={col._id}
                        onClick={() => handleItemClick("collection", col._id)}
                        className="w-full text-left flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 transition-all group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-1.5 bg-green-500/10 text-green-400 rounded-lg font-display">
                            <Folder className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">{col.name}</p>
                            <p className="text-xs text-gray-500 truncate mt-0.5">{col.description || "Folder Category"}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div className="px-4 py-2 bg-black/40 border-t border-white/5 text-[11px] text-gray-500 flex justify-between items-center">
          <span>Search query matching titles, content & tags</span>
          <span className="font-mono">⚡ Powered by MemoryOS Search</span>
        </div>
      </div>
    </div>
  );
};
