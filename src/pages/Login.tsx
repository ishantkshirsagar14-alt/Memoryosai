import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BrainCircuit, Mail, Lock, User, Sparkles, LogIn, UserPlus, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import { toast } from "sonner";

export const Login: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { login, register, token } = useAuth();
  const navigate = useNavigate();

  // If already authenticated, redirect to home
  useEffect(() => {
    if (token) {
      navigate("/");
    }
  }, [token, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (isRegister) {
      if (!username.trim()) {
        toast.error("Please enter a username.");
        return;
      }
      if (password !== confirmPassword) {
        toast.error("Passwords do not match.");
        return;
      }
      if (password.length < 6) {
        toast.error("Password must be at least 6 characters.");
        return;
      }
    }

    setLoading(true);
    try {
      if (isRegister) {
        await register(username.trim(), email.trim(), password);
        toast.success(`Welcome to MemoryOS, ${username}!`);
      } else {
        await login(email.trim(), password);
        toast.success("Welcome back!");
      }
      navigate("/");
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.error || "Authentication failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050510] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Decorative ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-electric-purple/10 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-neon-cyan/5 blur-[120px] pointer-events-none"></div>

      {/* Brand logo header */}
      <div className="flex items-center gap-3 mb-8 z-10">
        <div className="p-2.5 bg-gradient-to-tr from-electric-purple to-neon-cyan rounded-xl shadow-lg glow-purple">
          <BrainCircuit className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="font-display font-extrabold text-2xl text-white leading-none tracking-tight">
            MemoryOS <span className="text-neon-cyan">AI</span>
          </h1>
          <p className="text-[10px] text-gray-500 font-mono mt-1 tracking-widest uppercase">Personal Cognitive Space</p>
        </div>
      </div>

      {/* Main Auth Form Container */}
      <div className="w-full max-w-md bg-[#0a0a1f] border border-white/10 backdrop-blur-xl rounded-2xl p-8 shadow-2xl z-10 relative">
        {/* Glow boarder accent */}
        <div className={`absolute -inset-px rounded-2xl opacity-10 pointer-events-none bg-gradient-to-r ${isRegister ? "from-electric-purple to-neon-cyan" : "from-neon-cyan to-electric-purple"}`} />

        <div className="text-center mb-6">
          <h3 className="font-display font-bold text-xl text-white">
            {isRegister ? "Begin Your Journey" : "Cognitive Portal Login"}
          </h3>
          <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
            {isRegister 
              ? "Create a secure account to organize bookmark knowledge, save indexed notes, and run AI tests."
              : "Welcome back! Synchronize your personal mind space with Gemini assist."
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username (Register only) */}
          {isRegister && (
            <div>
              <label className="block text-xs text-gray-400 font-mono uppercase mb-1">Username</label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Your nickname"
                  className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-10 pr-4 py-2.5 text-sm transition-all placeholder-gray-600"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs text-gray-400 font-mono uppercase mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-10 pr-4 py-2.5 text-sm transition-all placeholder-gray-600"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs text-gray-400 font-mono uppercase mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-10 pr-10 py-2.5 text-sm transition-all placeholder-gray-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors cursor-pointer"
                id="toggle-password-btn"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password (Register only) */}
          {isRegister && (
            <div>
              <label className="block text-xs text-gray-400 font-mono uppercase mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-10 pr-10 py-2.5 text-sm transition-all placeholder-gray-600"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors cursor-pointer"
                  id="toggle-confirm-password-btn"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-electric-purple to-neon-cyan hover:opacity-90 active:scale-[0.98] text-white rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-lg glow-purple disabled:opacity-50 mt-2 cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : isRegister ? (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Create Free Account</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Authorized Login</span>
              </>
            )}
          </button>
        </form>

        {/* Toggle between Register/Login */}
        <div className="mt-6 text-center text-xs text-gray-400">
          {isRegister ? (
            <p>
              Already registered?{" "}
              <button
                onClick={() => setIsRegister(false)}
                className="text-neon-cyan hover:underline font-semibold font-mono"
              >
                Sign In Instead
              </button>
            </p>
          ) : (
            <p>
              New to MemoryOS?{" "}
              <button
                onClick={() => setIsRegister(true)}
                className="text-electric-purple hover:underline font-semibold font-mono"
              >
                Create Account
              </button>
            </p>
          )}
        </div>
      </div>

      {/* Privacy notice banner */}
      <p className="text-[10px] text-gray-600 mt-8 font-mono max-w-xs text-center leading-relaxed">
        Secure end-to-end sessions. Created by Ishant Kshirsagar. All Rights Reserved 22026.
      </p>
    </div>
  );
};
