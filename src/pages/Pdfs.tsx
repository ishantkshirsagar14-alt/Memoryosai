import React, { useState, useEffect, useRef } from "react";
import { 
  FileCode, 
  UploadCloud, 
  Trash2, 
  BrainCircuit, 
  CheckCircle, 
  Sparkles, 
  Download, 
  Clock, 
  Loader2,
  Zap
} from "lucide-react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.js";
import { StudyModal } from "../components/StudyModal.js";
import { toast } from "sonner";

export const Pdfs: React.FC = () => {
  const [pdfs, setPdfs] = useState<any[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradingPremium, setUpgradingPremium] = useState(false);

  // Study Modal state
  const [studyOpen, setStudyOpen] = useState(false);
  const [activePdfId, setActivePdfId] = useState("");
  const [activePdfName, setActivePdfName] = useState("");
  const [activePdfText, setActivePdfText] = useState("");

  const { user, refreshProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchPdfs = async () => {
    setLoading(true);
    try {
      const res = await api.get("/pdfs");
      setPdfs(res.data);
      await refreshProfile();
    } catch (err) {
      toast.error("Failed to load PDF register.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPdfs();
  }, []);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const uploadFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      toast.error("Only standard PDF documents are supported.");
      return;
    }

    // Limit to 100MB
    if (file.size > 100 * 1024 * 1024) {
      toast.error("File exceeds maximum upload size (100MB).");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("pdf", file);

    try {
      toast.loading("Uploading and indexing PDF page content...", { id: "uploading-pdf" });
      await api.post("/pdfs/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Document parsed and saved to Cognitive Library!", { id: "uploading-pdf" });
      fetchPdfs();
    } catch (err: any) {
      const errMsg = err.response?.data?.error || "Failed to parse and upload PDF.";
      toast.error(errMsg, { id: "uploading-pdf" });
      if (err.response?.data?.quotaExceeded) {
        setShowUpgradeModal(true);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleUpgradeToPremium = async () => {
    setUpgradingPremium(true);
    try {
      const res = await api.post("/user/upgrade");
      toast.success(res.data.message || "Successfully upgraded to Premium!", {
        duration: 5000,
        icon: "✨",
      });
      setShowUpgradeModal(false);
      await refreshProfile();
      fetchPdfs();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Upgrade failed. Please try again.");
    } finally {
      setUpgradingPremium(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      uploadFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to permanently delete this document and its AI index?")) return;
    try {
      await api.delete(`/pdfs/${id}`);
      toast.success("Document removed.");
      fetchPdfs();
    } catch (err) {
      toast.error("Failed to delete document.");
    }
  };

  const handleOpenStudy = (pdf: any) => {
    setActivePdfId(pdf._id);
    setActivePdfName(pdf.name);
    setActivePdfText(pdf.parsedText || pdf.textMetadata || `This is a parsed context placeholder for ${pdf.name}`);
    setStudyOpen(true);
  };

  // Convert bytes to readable sizes
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = 2;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  const isPremium = !!user?.isPremium;
  const storageLimit = isPremium ? 5 * 1024 * 1024 * 1024 : 5 * 1024 * 1024;
  const storageUsed = user?.storageUsed || 0;
  const storagePercentage = Math.min((storageUsed / storageLimit) * 100, 100);

  return (
    <div className="space-y-6 p-6">
      
      {/* Storage & Subscription Status Banner */}
      <div className="glass-panel border border-white/5 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 bg-gradient-to-r from-white/[0.01] to-white/[0.04] shadow-lg">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className={`p-3 rounded-xl shrink-0 ${isPremium ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-md' : 'bg-neon-orange/10 text-neon-orange border border-neon-orange/20 shadow-md'}`}>
            <Zap className="w-6 h-6 animate-pulse" />
          </div>
          <div className="space-y-1 w-full md:w-auto text-left">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-white">Database Storage Limit</h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-extrabold ${isPremium ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'}`}>
                {isPremium ? "⚡ PREMIUM UNLOCKED (5 GB)" : "FREE TIER (5 MB)"}
              </span>
            </div>
            <p className="text-xs text-gray-400">
              {isPremium ? (
                <>You have successfully activated your Premium <strong>5 GB</strong> database storage vault.</>
              ) : (
                <>Upload capacity is limited to <strong>5 MB</strong> on the Free Tier. Upgrade to unlock 5 GB!</>
              )}
            </p>
          </div>
        </div>

        {/* Storage Bar / Upgrade Button */}
        <div className="w-full md:w-80 space-y-2 shrink-0 text-left">
          <div className="flex justify-between text-xs font-mono text-gray-400">
            <span>Used: {formatBytes(storageUsed)}</span>
            <span>Limit: {isPremium ? "5 GB" : "5 MB"}</span>
          </div>
          <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/5">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${storagePercentage >= 90 ? 'bg-red-500' : storagePercentage >= 75 ? 'bg-amber-500' : 'bg-neon-orange'}`}
              style={{ width: `${storagePercentage}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] font-mono">
            <span className="text-gray-500">{storagePercentage.toFixed(1)}% capacity used</span>
            {!isPremium ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowUpgradeModal(true);
                }}
                className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Sparkles className="w-3 h-3 fill-current" />
                <span>Upgrade for 5 GB</span>
              </button>
            ) : (
              <span className="text-amber-500 font-bold flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-amber-500" />
                <span>Premium Account Active</span>
              </span>
            )}
          </div>
        </div>
      </div>
      
      {/* Upload area */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileSelect}
        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-4 ${
          dragActive 
            ? "border-neon-orange bg-neon-orange/5 glow-orange" 
            : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />

        {uploading ? (
          <div className="space-y-3">
            <Loader2 className="w-10 h-10 text-neon-orange animate-spin mx-auto" />
            <div>
              <p className="text-sm font-semibold text-white">Extracting document registers...</p>
              <p className="text-[11px] text-gray-500 mt-1">Reading PDF metadata stream & analyzing keywords...</p>
            </div>
          </div>
        ) : (
          <>
            <div className="p-4 bg-neon-orange/10 text-neon-orange rounded-full">
              <UploadCloud className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Drag & drop PDF here, or click to upload</h4>
              <p className="text-[11px] text-gray-500 mt-1">Accepts standard PDF documents up to 100MB</p>
            </div>
          </>
        )}
      </div>

      {/* Document grid listing */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-neon-orange font-mono uppercase tracking-wider">
            Indexed Documents ({pdfs.length})
          </h3>
          <span className="text-[10px] text-gray-500 font-mono">
            *PDF text is parsed server-side securely
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-500">
            <Loader2 className="w-8 h-8 text-neon-orange animate-spin" />
            <p className="font-mono text-xs uppercase tracking-wider">Loading documents...</p>
          </div>
        ) : pdfs.length === 0 ? (
          <div className="glass-panel border border-white/5 rounded-2xl p-12 text-center text-gray-500 space-y-4">
            <FileCode className="w-12 h-12 text-neon-orange mx-auto animate-pulse" />
            <div>
              <p className="text-sm font-semibold text-white">No PDF Documents Found</p>
              <p className="text-xs max-w-xs mx-auto mt-1 leading-relaxed">
                Your cognitive database is empty. Upload a class syllabus, textbook excerpt, or prep booklet to generate AI flashcards instantly.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pdfs.map((pdf) => (
              <div
                key={pdf._id}
                className="glass-panel border border-white/5 p-5 rounded-2xl hover:border-white/10 transition-all flex flex-col justify-between group relative"
              >
                {/* Visual file details */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-neon-orange/10 text-neon-orange rounded-xl shrink-0">
                    <FileCode className="w-6 h-6" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <h4 className="text-sm font-semibold text-white truncate group-hover:text-neon-orange transition-colors" title={pdf.name}>
                      {pdf.name}
                    </h4>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500 font-mono">
                      <span>{formatBytes(pdf.size)}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{new Date(pdf.createdAt).toLocaleDateString()}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Trigger controls */}
                <div className="flex gap-2 mt-5 pt-4 border-t border-white/5">
                  <button
                    onClick={() => handleOpenStudy(pdf)}
                    className="flex-1 py-2 bg-gradient-to-r from-electric-purple to-neon-cyan hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <BrainCircuit className="w-3.5 h-3.5" />
                    <span>Open Study Suite</span>
                  </button>

                  {pdf.url && (
                    <a
                      href={pdf.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-gray-300 rounded-xl transition-all"
                      title="Download Original PDF"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  )}

                  <button
                    onClick={(e) => handleDelete(pdf._id, e)}
                    className="p-2 bg-white/5 hover:bg-red-950/20 border border-white/10 hover:border-red-900/30 text-gray-500 hover:text-red-400 rounded-xl transition-all"
                    title="Delete Document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Study Modal overlay */}
      <StudyModal
        isOpen={studyOpen}
        onClose={() => setStudyOpen(false)}
        pdfId={activePdfId}
        pdfName={activePdfName}
        pdfTextContext={activePdfText}
      />

      {/* Premium Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel border border-amber-500/30 bg-neutral-950/95 rounded-3xl p-8 max-w-md w-full relative space-y-6 shadow-2xl glow-amber text-left">
            <button 
              className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
              onClick={() => setShowUpgradeModal(false)}
            >
              ✕
            </button>
            
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto shadow-lg border border-amber-500/20">
                <Sparkles className="w-8 h-8 animate-pulse" />
              </div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">Upgrade to Premium</h2>
              <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
                Expand your memory database capacity from 5 MB to 5 GB and unlock advanced cognitive features.
              </p>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-white">5 GB Memory Database Space</h4>
                  <p className="text-xs text-gray-500">Upload entire books, syllabi, manuals, and code documentation.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-white">Cognitive Chat Integration</h4>
                  <p className="text-xs text-gray-500">Ground and reference full PDF databases in your AI conversations.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-white">Flashcard & Quiz Generators</h4>
                  <p className="text-xs text-gray-500">Supercharge retention using interactive, AI-generated quiz models.</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={handleUpgradeToPremium}
                disabled={upgradingPremium}
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:opacity-95 disabled:opacity-50 text-black font-extrabold text-sm rounded-2xl transition-all shadow-lg shadow-amber-500/20 cursor-pointer flex items-center justify-center gap-2"
              >
                {upgradingPremium ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                    <span>Activating Premium Vault...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-black fill-current" />
                    <span>Unlock 5 GB Limit Now</span>
                  </>
                )}
              </button>
              
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="w-full py-2.5 bg-transparent hover:bg-white/5 text-gray-400 hover:text-white text-xs font-semibold rounded-2xl transition-all cursor-pointer"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
