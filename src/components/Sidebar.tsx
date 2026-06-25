import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  BrainCircuit, 
  LayoutDashboard, 
  FileText, 
  Link2, 
  FileCode, 
  FolderHeart, 
  User, 
  LogOut, 
  Menu, 
  X,
  Sparkles
} from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import { useTheme } from "../context/ThemeContext.js";

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "My Notes", path: "/notes", icon: FileText },
    { name: "Saved Links", path: "/links", icon: Link2 },
    { name: "PDF Manager", path: "/pdfs", icon: FileCode },
    { name: "Folders", path: "/folders", icon: FolderHeart },
    { name: "Cognitive Chat", path: "/chat", icon: BrainCircuit, premium: true },
    { name: "Premium Vault", path: "/premium", icon: Sparkles, gold: true },
  ];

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

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-sidebar-bg border-r border-sidebar-border backdrop-blur-xl transition-colors duration-200">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-panel-border">
        <div className="relative p-2 bg-gradient-to-tr from-electric-purple to-neon-cyan rounded-xl shadow-lg glow-purple light:shadow-none">
          <BrainCircuit className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg text-text-primary leading-none tracking-tight">
            MemoryOS <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-electric-purple light:from-blue-600 light:to-cyan-500">AI</span>
          </h1>
          <p className="text-[10px] text-text-secondary font-mono mt-1">v1.1.26 | ACTIVE</p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.name}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group relative border border-transparent ${
                active
                  ? item.gold
                    ? "bg-amber-500/15 border-amber-500/30 text-amber-400 font-semibold shadow-sm shadow-amber-500/5"
                    : "bg-white/5 border-white/10 text-neon-cyan light:bg-blue-50 light:border-blue-100 light:text-blue-600 font-semibold"
                  : item.gold
                    ? "text-amber-500/80 hover:text-amber-400 hover:bg-amber-500/10"
                    : "text-text-secondary hover:text-text-primary hover:bg-white/5 light:hover:bg-slate-100"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                    active 
                      ? item.gold 
                        ? "text-amber-400" 
                        : "text-neon-cyan light:text-blue-600" 
                      : item.gold
                        ? "text-amber-500/80 group-hover:text-amber-400"
                        : "text-text-secondary group-hover:text-text-primary"
                  }`}
                />
                <span className="font-medium text-sm">{item.name}</span>
              </div>
              {item.premium && (
                <span className="flex items-center gap-1 text-[10px] bg-electric-purple/20 text-electric-purple border border-electric-purple/30 px-2 py-0.5 rounded-full font-semibold">
                  <Sparkles className="w-2.5 h-2.5" /> AI
                </span>
              )}
              {item.gold && (
                <span className="flex items-center gap-1 text-[9px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded-full font-bold">
                  PRO
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Storage Used */}
      <div className="px-4 pb-4">
        <div className="bg-gradient-to-br from-[#7c3aed]/20 to-[#00f5ff]/10 p-4 rounded-2xl border border-[#7c3aed]/30 light:from-blue-50 light:to-cyan-50 light:border-blue-200">
          <p className="text-xs text-purple-300 light:text-blue-600 font-semibold mb-1 uppercase tracking-wider">Storage Used</p>
          <div className="w-full bg-white/10 light:bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${isPremium ? 'bg-gradient-to-r from-amber-400 to-amber-500' : 'bg-gradient-to-r from-neon-cyan to-electric-purple light:from-blue-500 light:to-cyan-400'}`}
              style={{ width: `${storagePercentage}%` }}
            ></div>
          </div>
          <div className="flex justify-between items-center mt-2">
            <p className="text-[10px] text-text-secondary light:text-slate-500">
              {formatBytes(storageUsed)} of {isPremium ? "5 GB" : "5 MB"}
            </p>
            <p className="text-[10px] text-text-secondary font-mono">
              {storagePercentage.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* User Session Footer */}
      {user && (
        <div className="p-4 border-t border-panel-border bg-black/40 light:bg-slate-50/50">
          <Link
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 light:hover:bg-slate-100 transition-all group mb-2"
          >
            <div className="relative">
              {user.profilePic ? (
                <img
                  src={user.profilePic}
                  alt={user.username}
                  className="w-10 h-10 rounded-full object-cover border-2 border-electric-purple/30 light:border-blue-400"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-electric-purple to-neon-cyan flex items-center justify-center font-display font-bold text-white border border-white/20">
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-panel-bg rounded-full"></span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-text-primary truncate group-hover:text-neon-cyan light:group-hover:text-blue-600 transition-colors">
                {user.username}
              </p>
              <p className="text-xs text-text-secondary truncate font-mono">
                {user.email}
              </p>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-red-950/10 hover:bg-red-950/30 text-red-400 border border-red-950/30 rounded-xl text-sm font-medium transition-all duration-200 light:bg-red-50 light:border-red-200 light:hover:bg-red-100"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (hidden on mobile) */}
      <aside className="hidden lg:block w-64 h-screen sticky top-0 flex-shrink-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer (sliding) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 z-50 transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent />
      </aside>
    </>
  );
};
