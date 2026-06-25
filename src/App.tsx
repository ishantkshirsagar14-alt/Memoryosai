import React, { useState, useEffect } from "react";
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Navigate, 
  useLocation 
} from "react-router-dom";
import { Toaster } from "sonner";

// Components
import { Sidebar } from "./components/Sidebar.js";
import { Navbar } from "./components/Navbar.js";
import { NoteModal } from "./components/NoteModal.js";
import { LinkModal } from "./components/LinkModal.js";
import { FolderModal } from "./components/FolderModal.js";
import { GlobalSearchModal } from "./components/GlobalSearchModal.js";

// Pages
import { Login } from "./pages/Login.js";
import { Dashboard } from "./pages/Dashboard.js";
import { Notes } from "./pages/Notes.js";
import { Links } from "./pages/Links.js";
import { Pdfs } from "./pages/Pdfs.js";
import { Folders } from "./pages/Folders.js";
import { Chat } from "./pages/Chat.js";
import { Profile } from "./pages/Profile.js";
import { Premium } from "./pages/Premium.js";
import { NotFound } from "./pages/NotFound.js";

// Context & API
import { AuthProvider, useAuth } from "./context/AuthContext.js";
import { ThemeProvider, useTheme } from "./context/ThemeContext.js";
import { api } from "./services/api.js";

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-app-bg flex flex-col items-center justify-center gap-3 text-text-primary">
        <div className="w-8 h-8 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin"></div>
        <p className="font-mono text-xs text-text-secondary uppercase tracking-widest">Validating security stream...</p>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Main Layout inside Authentication
const AuthenticatedLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  
  // Modals state
  const [noteOpen, setNoteOpen] = useState(false);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);

  // Folders category Cache
  const [collections, setCollections] = useState<any[]>([]);

  const location = useLocation();

  const fetchCollections = async () => {
    try {
      const res = await api.get("/collections");
      setCollections(res.data || []);
    } catch (err) {
      console.error("Failed to load folders");
    }
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  // Listen for keyboard command: CMD+K or CTRL+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Get Clean Title from route
  const getRouteTitle = () => {
    const path = location.pathname;
    if (path === "/") return "Cognitive Dashboard";
    if (path === "/notes") return "My Notes Vault";
    if (path === "/links") return "Saved Link Saver";
    if (path === "/pdfs") return "Document PDF Manager";
    if (path === "/folders") return "Folder Collections";
    if (path === "/chat") return "AI Cognitive Chat";
    if (path === "/profile") return "User Settings & Profile";
    if (path === "/premium") return "Premium Upgrade Vault";
    return "Not Found";
  };

  const handleOpenNote = (noteId: string | null = null) => {
    setActiveNoteId(noteId);
    setNoteOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-app-bg text-text-primary transition-colors duration-200">
      {/* Sidebar navigation */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Primary content area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar 
          title={getRouteTitle()} 
          setMobileOpen={setMobileOpen} 
          onOpenSearch={() => setSearchOpen(true)} 
        />

        {/* Dynamic nested views */}
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route 
              path="/" 
              element={
                <Dashboard 
                  onOpenNote={() => handleOpenNote()} 
                  onOpenLink={() => setLinkOpen(true)} 
                  onOpenFolder={() => setFolderOpen(true)} 
                />
              } 
            />
            <Route 
              path="/notes" 
              element={
                <Notes 
                  onOpenNote={handleOpenNote} 
                  collections={collections} 
                />
              } 
            />
            <Route 
              path="/links" 
              element={
                <Links 
                  onOpenLink={() => setLinkOpen(true)} 
                  collections={collections} 
                />
              } 
            />
            <Route path="/pdfs" element={<Pdfs />} />
            <Route 
              path="/folders" 
              element={
                <Folders 
                  onOpenFolder={() => setFolderOpen(true)} 
                  collections={collections} 
                  onRefreshCollections={fetchCollections} 
                />
              } 
            />
            <Route path="/chat" element={<Chat />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/premium" element={<Premium />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>

      {/* Global Modals overlay portal */}
      <NoteModal
        isOpen={noteOpen}
        onClose={() => setNoteOpen(false)}
        noteId={activeNoteId}
        onSave={() => {
          // Trigger refresh events where applicable
          window.dispatchEvent(new Event("refresh-notes"));
        }}
        collections={collections}
      />

      <LinkModal
        isOpen={linkOpen}
        onClose={() => setLinkOpen(false)}
        onSave={() => {
          window.dispatchEvent(new Event("refresh-links"));
        }}
        collections={collections}
      />

      <FolderModal
        isOpen={folderOpen}
        onClose={() => setFolderOpen(false)}
        onSave={() => {
          fetchCollections();
          window.dispatchEvent(new Event("refresh-collections"));
        }}
      />

      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onOpenNote={(noteId) => handleOpenNote(noteId)}
      />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          {/* Modern styled Sonner notifications */}
          <Toaster 
            theme="dark" 
            position="bottom-right" 
            toastOptions={{
              style: {
                background: "#090911",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                color: "#f1f1f3"
              }
            }}
          />
          
          <Routes>
            {/* Unprotected Auth Gateway */}
            <Route path="/login" element={<Login />} />

            {/* Secured Application wrapper */}
            <Route 
              path="/*" 
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
