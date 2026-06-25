import React from "react";
import { Menu, Search, Sparkles, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import { useTheme } from "../context/ThemeContext.js";

interface NavbarProps {
  title: string;
  setMobileOpen: (open: boolean) => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ title, setMobileOpen, onOpenSearch }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 w-full bg-header-bg backdrop-blur-md border-b border-panel-border h-20 px-6 flex items-center justify-between transition-colors duration-200">
      {/* Page Title & Mobile Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-all"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="font-display font-semibold text-lg text-white capitalize tracking-tight">
          {title}
        </h2>
      </div>

      {/* Center CMD+K Search trigger */}
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenSearch}
          className="hidden md:flex items-center gap-3 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/20 text-white/80 hover:text-white rounded-xl text-sm transition-all shadow-inner w-64 text-left"
        >
          <Search className="w-4 h-4 text-white/70" />
          <span className="flex-1 text-xs">Search everything...</span>
          <span className="text-[10px] bg-black/40 text-white/90 px-1.5 py-0.5 rounded font-mono border border-white/10">
            ⌘K
          </span>
        </button>

        {/* Small Screen Search icon */}
        <button
          onClick={onOpenSearch}
          className="md:hidden p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-all"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Theme Toggle Switch */}
        <button
          onClick={toggleTheme}
          className="p-2 bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/20 rounded-xl text-white transition-all shadow-md flex items-center justify-center cursor-pointer active:scale-95"
          title={theme === "dark" ? "Toggle Light Mode" : "Toggle Dark Mode"}
        >
          {theme === "dark" ? (
            <Sun className="w-4.5 h-4.5 text-amber-300 animate-pulse" />
          ) : (
            <Moon className="w-4.5 h-4.5 text-slate-100" />
          )}
        </button>

        {/* Status Bubble */}
        <div className="flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/20 rounded-full font-mono text-[10px] text-white">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping"></span>
          <span className="font-semibold tracking-wider">SECURE GATEWAY</span>
        </div>
      </div>
    </header>
  );
};
