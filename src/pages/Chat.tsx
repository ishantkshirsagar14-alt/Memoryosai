import React, { useState, useEffect, useRef } from "react";
import { 
  BrainCircuit, 
  Send, 
  Sparkles, 
  BookOpen, 
  FileText, 
  Clock, 
  Trash2,
  Globe,
  Plus,
  Loader2,
  Paperclip,
  CheckCircle,
  HelpCircle
} from "lucide-react";
import { api } from "../services/api.js";
import { toast } from "sonner";

export const Chat: React.FC = () => {
  const [messages, setMessages] = useState<any[]>([
    {
      role: "model",
      text: "Hello! I am your MemoryOS AI assistant. Sift through your notes, ask questions, or synthesize study blueprints instantly by selecting an active document or note source below.",
      time: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Context Selection dropdowns
  const [notes, setNotes] = useState<any[]>([]);
  const [pdfs, setPdfs] = useState<any[]>([]);
  const [contextType, setContextType] = useState<"general" | "note" | "pdf">("general");
  const [selectedContextId, setSelectedContextId] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch Notes and PDFs for context selection
  useEffect(() => {
    const fetchContexts = async () => {
      try {
        const notesRes = await api.get("/notes");
        const pdfsRes = await api.get("/pdfs");
        setNotes(notesRes.data || []);
        setPdfs(pdfsRes.data || []);
      } catch (err) {
        console.error("Context fetch failed", err);
      }
    };
    fetchContexts();
  }, []);

  // Auto Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const queryText = input.trim();
    if (!queryText) return;

    // Append User Message to thread
    const newUserMsg = { role: "user", text: queryText, time: new Date() };
    setMessages((prev) => [...prev, newUserMsg]);
    setInput("");
    setLoading(true);

    try {
      // Map history for Gemini SDK
      const history = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      // Trigger server-side chat endpoint
      const payload = {
        message: queryText,
        contextType: contextType === "general" ? undefined : contextType,
        contextId: contextType === "general" ? undefined : selectedContextId,
        history,
      };

      const res = await api.post("/ai/chat", payload);

      // Append AI Reply to thread
      const aiReplyMsg = {
        role: "model",
        text: res.data.reply,
        time: new Date(),
      };
      setMessages((prev) => [...prev, aiReplyMsg]);
    } catch (err) {
      toast.error("AI response channel failed.");
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: "⚠️ Sorry, there was an error processing your message through the AI index. Please check your credentials or network connection.",
          time: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetChat = () => {
    if (window.confirm("Do you want to clear current chat thread conversation history?")) {
      setMessages([
        {
          role: "model",
          text: "Cognitive stream reset. Ready for next query.",
          time: new Date()
        }
      ]);
      setContextType("general");
      setSelectedContextId("");
    }
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-white/5 bg-[#030308]/40 p-6">
      
      {/* 1. Left side: Context selector settings panel */}
      <div className="w-full md:w-80 p-4 space-y-6 flex flex-col justify-between shrink-0 overflow-y-auto">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Paperclip className="w-4 h-4 text-neon-cyan" />
            <span>Select Active Context</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Talking to a specific note or PDF grounds the AI's answers directly inside that source's parsed contents.
          </p>

          {/* Context Selector options */}
          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1.5">Context Source Type</label>
              <select
                value={contextType}
                onChange={(e) => {
                  setContextType(e.target.value as any);
                  setSelectedContextId("");
                }}
                className="w-full bg-white/5 border border-white/10 focus:outline-none text-white rounded-xl px-3 py-2 text-xs transition-all appearance-none"
              >
                <option value="general">🌍 General Gemini Assistant</option>
                <option value="note">📝 Specific Saved Note</option>
                <option value="pdf">📁 Specific Indexed Document (PDF)</option>
              </select>
            </div>

            {/* Note Sub-Selector */}
            {contextType === "note" && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-150">
                <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1.5">Select Note Source</label>
                <select
                  value={selectedContextId}
                  required
                  onChange={(e) => setSelectedContextId(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 focus:outline-none text-white rounded-xl px-3 py-2 text-xs transition-all appearance-none"
                >
                  <option value="">-- Choose Note --</option>
                  {notes.map((n) => (
                    <option key={n._id} value={n._id}>📝 {n.title}</option>
                  ))}
                </select>
              </div>
            )}

            {/* PDF Sub-Selector */}
            {contextType === "pdf" && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-150">
                <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1.5">Select Document Source</label>
                <select
                  value={selectedContextId}
                  required
                  onChange={(e) => setSelectedContextId(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 focus:outline-none text-white rounded-xl px-3 py-2 text-xs transition-all appearance-none"
                >
                  <option value="">-- Choose Document --</option>
                  {pdfs.map((p) => (
                    <option key={p._id} value={p._id}>📁 {p.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Clear Thread Trigger */}
        <button
          onClick={handleResetChat}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-red-950/10 hover:bg-red-950/20 text-red-400 border border-red-950/30 rounded-xl text-xs font-semibold transition-all mt-4"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Thread Log</span>
        </button>
      </div>

      {/* 2. Right side: Main chat dialogue layout */}
      <div className="flex-1 flex flex-col h-full pl-0 md:pl-6 pt-4 md:pt-0 overflow-hidden">
        
        {/* Chat window viewport */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, idx) => {
            const isUser = m.role === "user";
            return (
              <div
                key={idx}
                className={`flex gap-3 max-w-3xl ${
                  isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                {/* Visual profile icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                  isUser 
                    ? "bg-gradient-to-tr from-electric-purple to-neon-cyan border-white/10 text-white font-bold" 
                    : "bg-black/40 border-white/10 text-neon-cyan"
                }`}>
                  {isUser ? "U" : <BrainCircuit className="w-4.5 h-4.5" />}
                </div>

                {/* Message Bubble text content */}
                <div className={`p-4 rounded-2xl text-xs md:text-sm leading-relaxed whitespace-pre-wrap ${
                  isUser 
                    ? "bg-electric-purple/10 border border-electric-purple/20 text-white rounded-tr-none" 
                    : "bg-[#07070d] border border-white/5 text-gray-200 rounded-tl-none shadow-md"
                }`}>
                  {m.text}
                </div>
              </div>
            );
          })}

          {/* AI generating loader */}
          {loading && (
            <div className="flex gap-3 max-w-xl mr-auto">
              <div className="w-8 h-8 rounded-full bg-black/40 border border-white/10 text-neon-cyan flex items-center justify-center shrink-0 animate-pulse">
                <BrainCircuit className="w-4.5 h-4.5" />
              </div>
              <div className="p-4 bg-[#07070d] border border-white/5 text-gray-500 rounded-2xl rounded-tl-none flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-neon-cyan" />
                <span className="font-mono text-xs uppercase tracking-wider">AI is processing context...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Form Send Box */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-white/5 bg-black/25 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              contextType === "general"
                ? "Ask anything... (e.g. explain space travel)"
                : `Ask questions about this active ${contextType}...`
            }
            className="flex-1 bg-white/5 border border-white/10 focus:border-neon-cyan/50 focus:outline-none text-white rounded-xl px-4 py-3 text-sm transition-all placeholder-gray-600 shadow-inner"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-neon-cyan hover:opacity-90 disabled:opacity-30 disabled:pointer-events-none text-black rounded-xl p-3 transition-all flex items-center justify-center shadow glow-cyan shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
