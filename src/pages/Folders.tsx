import React, { useState, useEffect } from "react";
import { 
  Folder, 
  Plus, 
  Trash2, 
  FileText, 
  Link2, 
  ArrowRight, 
  AlignLeft,
  Loader2
} from "lucide-react";
import { api } from "../services/api.js";
import { toast } from "sonner";

interface FoldersProps {
  onOpenFolder: () => void;
  collections: any[];
  onRefreshCollections: () => void;
}

export const Folders: React.FC<FoldersProps> = ({ onOpenFolder, collections, onRefreshCollections }) => {
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [folderNotes, setFolderNotes] = useState<any[]>([]);
  const [folderLinks, setFolderLinks] = useState<any[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  // Fetch items for selected folder
  useEffect(() => {
    if (selectedFolderId) {
      const fetchFolderContent = async () => {
        setLoadingItems(true);
        try {
          const notesRes = await api.get("/notes");
          const linksRes = await api.get("/links");

          const filteredNotes = notesRes.data.filter((n: any) => n.collectionId === selectedFolderId);
          const filteredLinks = linksRes.data.filter((l: any) => l.collectionId === selectedFolderId);

          setFolderNotes(filteredNotes);
          setFolderLinks(filteredLinks);
        } catch (err) {
          toast.error("Failed to fetch folder group items.");
        } finally {
          setLoadingItems(false);
        }
      };

      fetchFolderContent();
    } else {
      setFolderNotes([]);
      setFolderLinks([]);
    }
  }, [selectedFolderId]);

  const handleDeleteFolder = async (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete folder "${name}"? Notes and Links inside will be kept, but unassigned.`)) return;
    try {
      await api.delete(`/collections/${id}`);
      toast.success("Folder removed.");
      setSelectedFolderId(null);
      onRefreshCollections();
    } catch (err) {
      toast.error("Failed to delete folder.");
    }
  };

  return (
    <div className="space-y-6 p-6">
      
      {/* Upper header action area */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-green-400 font-mono uppercase tracking-wider">
          Saved Folder Collections ({collections.length})
        </h3>
        <button
          onClick={onOpenFolder}
          className="px-4 py-2 bg-green-500 hover:bg-green-600 text-black text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 shadow glow-green"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Folder</span>
        </button>
      </div>

      {/* Main split: Folders grid left, folder details listing right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Folder Grid cards */}
        <div className="lg:col-span-1 space-y-3">
          {collections.length === 0 ? (
            <div className="glass-panel border border-white/5 rounded-2xl p-8 text-center text-gray-500 space-y-2">
              <Folder className="w-10 h-10 text-green-400 mx-auto animate-pulse" />
              <p className="text-sm font-semibold text-white">No Folders Created</p>
              <p className="text-xs max-w-xs mx-auto">
                Group notes and links into logical topics. Create your first folder collection to stay clean!
              </p>
            </div>
          ) : (
            collections.map((col) => {
              const isSelected = selectedFolderId === col._id;
              return (
                <div
                  key={col._id}
                  onClick={() => setSelectedFolderId(col._id)}
                  className={`p-4 border rounded-2xl transition-all cursor-pointer flex items-center justify-between group ${
                    isSelected 
                      ? "bg-green-500/10 border-green-500 text-white" 
                      : "bg-[#07070d] border-white/5 hover:border-white/10 text-gray-400 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0">{col.icon || "📁"}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate text-white">{col.name}</p>
                      <p className="text-[11px] text-gray-500 truncate mt-0.5">{col.description || "No description set"}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={(e) => handleDeleteFolder(col._id, col.name, e)}
                      className="p-1.5 text-gray-500 hover:text-red-400 rounded-lg hover:bg-white/5 opacity-0 group-hover:opacity-100 transition-all"
                      title="Delete Folder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right column: Selected Folder lists */}
        <div className="lg:col-span-2">
          {!selectedFolderId ? (
            <div className="glass-panel border border-white/5 rounded-2xl p-12 text-center text-gray-500">
              <Folder className="w-12 h-12 text-green-400/50 mx-auto mb-4" />
              <p className="text-sm">Select a Folder Category</p>
              <p className="text-xs mt-1 max-w-xs mx-auto">
                Click a folder on the left grid to view and manage its grouped notes and bookmarked resources.
              </p>
            </div>
          ) : (
            <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-6">
              
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg">📁</span>
                  <h4 className="text-sm font-bold text-white uppercase font-mono">
                    Folder Contents Group
                  </h4>
                </div>
                <span className="text-[11px] text-gray-500 font-mono">
                  {folderNotes.length} Notes • {folderLinks.length} Links
                </span>
              </div>

              {loadingItems ? (
                <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-500">
                  <Loader2 className="w-6 h-6 text-green-400 animate-spin" />
                  <span className="text-xs font-mono">Querying files...</span>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Notes group */}
                  <div>
                    <h5 className="text-xs font-semibold text-electric-purple uppercase font-mono tracking-wider mb-3 flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Grouped Notes ({folderNotes.length})</span>
                    </h5>
                    
                    {folderNotes.length === 0 ? (
                      <p className="text-xs text-gray-500 italic">No notes categorised in this folder.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {folderNotes.map((note) => (
                          <div
                            key={note._id}
                            className="p-3.5 bg-black/40 border border-white/5 rounded-xl space-y-1"
                          >
                            <h6 className="text-xs font-semibold text-white truncate">{note.title}</h6>
                            <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">
                              {note.content || "Empty draft content..."}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Links group */}
                  <div>
                    <h5 className="text-xs font-semibold text-neon-cyan uppercase font-mono tracking-wider mb-3 flex items-center gap-2">
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Grouped Bookmarks ({folderLinks.length})</span>
                    </h5>

                    {folderLinks.length === 0 ? (
                      <p className="text-xs text-gray-500 italic">No resource bookmarks categorized in this folder.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {folderLinks.map((lk) => (
                          <div
                            key={lk._id}
                            className="p-3.5 bg-black/40 border border-white/5 rounded-xl flex items-center justify-between"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-white truncate">{lk.title}</p>
                              <p className="text-[10px] text-neon-cyan/80 truncate font-mono mt-0.5">{lk.url}</p>
                            </div>
                            <a
                              href={lk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-400 hover:text-white transition-all ml-2"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
