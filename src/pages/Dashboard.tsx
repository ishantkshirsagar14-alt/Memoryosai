import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  FileText, 
  Link2, 
  FileCode, 
  FolderHeart, 
  BrainCircuit, 
  Sparkles, 
  Activity, 
  Plus, 
  Tag, 
  ArrowRight,
  ExternalLink,
  Loader2
} from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../services/api.js";
import { toast } from "sonner";

interface DashboardStats {
  totals: {
    notes: number;
    links: number;
    pdfs: number;
    collections: number;
    tags: number;
    chats: number;
  };
  meta: {
    pinnedNotes: number;
    favoriteNotes: number;
  };
  recentActivity: any[];
}

interface DashboardProps {
  onOpenNote: () => void;
  onOpenLink: () => void;
  onOpenFolder: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onOpenNote, onOpenLink, onOpenFolder }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await api.get("/dashboard/stats");
      setStats(res.data);
    } catch (err) {
      toast.error("Failed to load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Compute Greeting based on hour
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return "Good morning";
    if (hr < 18) return "Good afternoon";
    return "Good evening";
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 gap-3 text-text-secondary">
        <Loader2 className="w-8 h-8 text-neon-cyan animate-spin" />
        <span className="font-mono text-xs uppercase tracking-wider">Syncing database registers...</span>
      </div>
    );
  }

  const totals = stats?.totals || { notes: 0, links: 0, pdfs: 0, collections: 0, tags: 0, chats: 0 };
  const recentActivity = stats?.recentActivity || [];

  return (
    <div className="space-y-8 p-6">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-panel-border bg-gradient-to-tr from-electric-purple/15 via-panel-bg to-neon-cyan/10 p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-electric-purple/5 blur-[80px] pointer-events-none"></div>
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2 text-xs text-neon-cyan light:text-blue-600 font-mono font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>MemoryOS Engine v1.1.26 | ONLINE</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-extrabold text-text-primary tracking-tight">
            {getGreeting()}, {user?.username || "Researcher"}!
          </h1>
          <p className="text-sm text-text-secondary max-w-2xl leading-relaxed">
            Consolidate your links, notes, and academic files into a centralized cognitive vault. Use Gemini context analysis to query your documents, or draft new summaries.
          </p>

          {/* Core Action Short Links */}
          <div className="flex flex-wrap gap-2.5 pt-4">
            <button
              onClick={onOpenNote}
              className="px-4 py-2 bg-gradient-to-r from-neon-cyan to-electric-purple hover:shadow-lg hover:shadow-neon-cyan/20 text-white text-xs font-semibold rounded-xl active:scale-[0.98] transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-black font-bold" />
              <span className="text-white font-bold">Create Note</span>
            </button>
            <button
              onClick={onOpenLink}
              className="px-4 py-2 bg-panel-border/20 hover:bg-panel-border/30 border border-panel-border text-text-primary text-xs font-semibold rounded-xl active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-neon-cyan light:text-blue-500" />
              <span>Save Bookmark Link</span>
            </button>
            <Link
              to="/pdfs"
              className="px-4 py-2 bg-panel-border/20 hover:bg-panel-border/30 border border-panel-border text-text-primary text-xs font-semibold rounded-xl active:scale-[0.98] transition-all flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-neon-orange" />
              <span>Index PDF Document</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Metric 1 */}
        <Link to="/notes" className="glass-panel hover:bg-panel-border/30 border border-panel-border p-5 rounded-2xl transition-all group relative">
          <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-electric-purple"></div>
          <div className="w-9 h-9 rounded-xl bg-electric-purple/10 flex items-center justify-center text-electric-purple mb-4 group-hover:scale-110 transition-transform">
            <FileText className="w-4.5 h-4.5" />
          </div>
          <p className="text-2xl font-bold text-text-primary font-mono">{totals.notes}</p>
          <p className="text-xs text-text-secondary font-mono uppercase mt-1">Total Notes</p>
        </Link>

        {/* Metric 2 */}
        <Link to="/links" className="glass-panel hover:bg-panel-border/30 border border-panel-border p-5 rounded-2xl transition-all group relative">
          <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-neon-cyan"></div>
          <div className="w-9 h-9 rounded-xl bg-neon-cyan/10 flex items-center justify-center text-neon-cyan mb-4 group-hover:scale-110 transition-transform">
            <Link2 className="w-4.5 h-4.5" />
          </div>
          <p className="text-2xl font-bold text-text-primary font-mono">{totals.links}</p>
          <p className="text-xs text-text-secondary font-mono uppercase mt-1">Saved Links</p>
        </Link>

        {/* Metric 3 */}
        <Link to="/pdfs" className="glass-panel hover:bg-panel-border/30 border border-panel-border p-5 rounded-2xl transition-all group relative">
          <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-neon-orange"></div>
          <div className="w-9 h-9 rounded-xl bg-neon-orange/10 flex items-center justify-center text-neon-orange mb-4 group-hover:scale-110 transition-transform">
            <FileCode className="w-4.5 h-4.5" />
          </div>
          <p className="text-2xl font-bold text-text-primary font-mono">{totals.pdfs}</p>
          <p className="text-xs text-text-secondary font-mono uppercase mt-1">Indexed PDFs</p>
        </Link>

        {/* Metric 4 */}
        <Link to="/folders" className="glass-panel hover:bg-panel-border/30 border border-panel-border p-5 rounded-2xl transition-all group relative">
          <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-green-400"></div>
          <div className="w-9 h-9 rounded-xl bg-green-400/10 flex items-center justify-center text-green-400 mb-4 group-hover:scale-110 transition-transform">
            <FolderHeart className="w-4.5 h-4.5" />
          </div>
          <p className="text-2xl font-bold text-text-primary font-mono">{totals.collections}</p>
          <p className="text-xs text-text-secondary font-mono uppercase mt-1">Folders</p>
        </Link>

        {/* Metric 5 */}
        <Link to="/chat" className="glass-panel hover:bg-panel-border/30 border border-panel-border p-5 rounded-2xl transition-all group relative">
          <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-pink-500"></div>
          <div className="w-9 h-9 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-500 mb-4 group-hover:scale-110 transition-transform">
            <BrainCircuit className="w-4.5 h-4.5" />
          </div>
          <p className="text-2xl font-bold text-text-primary font-mono">{totals.chats}</p>
          <p className="text-xs text-text-secondary font-mono uppercase mt-1">AI Chats</p>
        </Link>

        {/* Metric 6 */}
        <div className="glass-panel border border-panel-border p-5 rounded-2xl relative">
          <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-yellow-400"></div>
          <div className="w-9 h-9 rounded-xl bg-yellow-400/10 flex items-center justify-center text-yellow-400 mb-4">
            <Tag className="w-4.5 h-4.5" />
          </div>
          <p className="text-2xl font-bold text-text-primary font-mono">{totals.tags}</p>
          <p className="text-xs text-text-secondary font-mono uppercase mt-1">Active Tags</p>
        </div>
      </div>

      {/* Main split dashboard section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Activity & Core Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-panel-border space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
              <Activity className="w-4.5 h-4.5 text-neon-cyan" />
              <span>Real-Time Cognitive Log</span>
            </div>
            
            {recentActivity.length === 0 ? (
              <div className="text-center py-10 text-text-secondary text-xs">
                No recent activity logged in this vault session. Use the action panel above to get started!
              </div>
            ) : (
              <div className="divide-y divide-panel-border/30">
                {recentActivity.map((act, idx) => {
                  let badgeColor = "text-electric-purple bg-electric-purple/10 border-electric-purple/20";
                  if (act.type === "link") badgeColor = "text-neon-cyan bg-neon-cyan/10 border-neon-cyan/20";
                  if (act.type === "pdf") badgeColor = "text-neon-orange bg-neon-orange/10 border-neon-orange/20";

                  return (
                    <div key={idx} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`text-[10px] px-2 py-0.5 rounded border font-semibold font-mono ${badgeColor}`}>
                          {act.type.toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm text-text-primary font-semibold truncate">{act.title}</p>
                          <p className="text-[10px] text-text-secondary mt-0.5">{act.action}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-text-secondary font-mono">
                        {new Date(act.time).toLocaleDateString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Shortcut Guide & Profile status */}
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-panel-border bg-gradient-to-br from-panel-bg to-panel-bg/80 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
              <Sparkles className="w-4.5 h-4.5 text-neon-orange" />
              <span>Study Suite Shortcuts</span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Open your PDF Manager to extract core study models like 3D interactive flashcards and multiple-choice tests generated using Gemini!
            </p>
            <Link
              to="/pdfs"
              className="flex items-center justify-between p-3 rounded-xl bg-panel-border/20 hover:bg-panel-border/30 border border-panel-border text-xs font-semibold text-text-primary group"
            >
              <span>Go to PDF Document Index</span>
              <ArrowRight className="w-4 h-4 text-text-secondary group-hover:translate-x-1 transition-all" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
