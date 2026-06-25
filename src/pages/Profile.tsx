import React, { useState, useRef } from "react";
import { User, Mail, Lock, UploadCloud, Check, AlertCircle, Loader2, Zap, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../services/api.js";
import { toast } from "sonner";

export const Profile: React.FC = () => {
  const { user, updateProfile, updateProfilePic, refreshProfile } = useAuth();

  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [profileLoading, setProfileLoading] = useState(false);

  // Password details
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !email.trim()) {
      toast.error("Please enter a valid username and email.");
      return;
    }

    setProfileLoading(true);
    try {
      await updateProfile(username.trim(), email.trim());
      toast.success("Profile saved successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to update profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    setPasswordLoading(true);
    try {
      await api.put("/user/change-password", { currentPassword, newPassword });
      toast.success("Password modified successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Password change rejected.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const [upgrading, setUpgrading] = useState(false);

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const res = await api.post("/user/upgrade");
      toast.success(res.data.message || "Successfully upgraded to Premium!", {
        duration: 5000,
        icon: "✨",
      });
      await refreshProfile();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Upgrade failed.");
    } finally {
      setUpgrading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!["image/jpeg", "image/png", "image/gif"].includes(file.type)) {
        toast.error("Only JPEG, PNG, or GIF image formats are permitted.");
        return;
      }

      // Limit to 4MB
      if (file.size > 4 * 1024 * 1024) {
        toast.error("Profile picture size must be under 4MB.");
        return;
      }

      const formData = new FormData();
      formData.append("profilePic", file);

      try {
        toast.loading("Uploading picture...", { id: "pfp-upload" });
        await updateProfilePic(formData);
        toast.success("Profile picture updated successfully!", { id: "pfp-upload" });
      } catch (err) {
        toast.error("Failed to upload profile picture.", { id: "pfp-upload" });
      }
    }
  };

  return (
    <div className="space-y-8 p-6 max-w-4xl">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Card: Profile Pic summary */}
        <div className="md:col-span-1 glass-panel border border-white/5 rounded-2xl p-6 text-center space-y-4">
          <div className="relative w-32 h-32 mx-auto">
            {user?.profilePic ? (
              <img
                src={user.profilePic}
                alt={user.username}
                className="w-full h-full rounded-full object-cover border-4 border-electric-purple/30 shadow-2xl"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-gradient-to-tr from-electric-purple to-neon-cyan flex items-center justify-center font-display font-extrabold text-white text-3xl border border-white/20">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <div>
            <h4 className="text-base font-bold text-white">{user?.username}</h4>
            <p className="text-xs text-gray-500 font-mono mt-1">{user?.email}</p>
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold rounded-xl transition-all"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload New Photo</span>
          </button>
        </div>

        {/* Right content forms */}
        <div className="md:col-span-2 space-y-6">
          {/* General profile edit */}
          <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-4">
            <h4 className="text-sm font-semibold text-white uppercase font-mono tracking-wider pb-3 border-b border-white/5">
              General Identity Details
            </h4>
            
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Username</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-9 pr-4 py-2 text-xs transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-9 pr-4 py-2 text-xs transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="px-4 py-2 bg-electric-purple hover:opacity-90 text-white text-xs font-semibold rounded-xl transition-all flex items-center gap-1 shadow-md glow-purple disabled:opacity-50"
                >
                  {profileLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>

          {/* Change password edit */}
          <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-4">
            <h4 className="text-sm font-semibold text-white uppercase font-mono tracking-wider pb-3 border-b border-white/5">
              Modify Secure Password
            </h4>

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Current Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-9 pr-4 py-2 text-xs transition-all placeholder-gray-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">New Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-9 pr-4 py-2 text-xs transition-all placeholder-gray-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 font-mono uppercase mb-1.5">Confirm New Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 focus:border-electric-purple/50 focus:outline-none text-white rounded-xl pl-9 pr-4 py-2 text-xs transition-all placeholder-gray-600"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="px-4 py-2 bg-gradient-to-r from-electric-purple to-neon-cyan text-white text-xs font-semibold rounded-xl transition-all flex items-center gap-1 shadow-md disabled:opacity-50"
                >
                  {passwordLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </div>

          {/* Database Subscription & Memory Space */}
          <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h4 className="text-sm font-semibold text-white uppercase font-mono tracking-wider">
                Database Storage & Plans
              </h4>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${user?.isPremium ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-sm" : "bg-neutral-800 text-gray-400 border border-white/5"}`}>
                {user?.isPremium ? "PREMIUM ACCOUNT ACTIVE" : "FREE PLAN"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
              {/* Storage details */}
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-mono text-gray-400">
                  <span>Current Storage Used</span>
                  <span>{user?.isPremium ? "5 GB Limit" : "5 MB Limit"}</span>
                </div>
                
                {/* Progress bar */}
                <div className="w-full bg-white/5 rounded-full h-2.5 overflow-hidden border border-white/5">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      ((user?.storageUsed || 0) / (user?.isPremium ? 5 * 1024 * 1024 * 1024 : 5 * 1024 * 1024)) >= 0.9 
                        ? 'bg-red-500' 
                        : ((user?.storageUsed || 0) / (user?.isPremium ? 5 * 1024 * 1024 * 1024 : 5 * 1024 * 1024)) >= 0.75 
                          ? 'bg-amber-500' 
                          : 'bg-neon-orange'
                    }`}
                    style={{ 
                      width: `${Math.min(
                        ((user?.storageUsed || 0) / (user?.isPremium ? 5 * 1024 * 1024 * 1024 : 5 * 1024 * 1024)) * 100, 
                        100
                      )}%` 
                    }}
                  />
                </div>
                
                <p className="text-[11px] text-gray-500 font-mono">
                  {((user?.storageUsed || 0) / (1024 * 1024)).toFixed(2)} MB of {user?.isPremium ? "5,120 MB (5 GB)" : "5 MB"} occupied
                </p>
              </div>

              {/* Upgrade control */}
              <div className="flex flex-col justify-center space-y-3 bg-white/[0.01] border border-white/5 rounded-xl p-4">
                {user?.isPremium ? (
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-amber-400 flex items-center gap-1">
                      <Sparkles className="w-4 h-4 fill-current animate-pulse" />
                      <span>MemoryOS Premium Activated!</span>
                    </p>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      You have full access to high-speed 5 GB storage and unlimited AI suite generation.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Upgrade to Premium to increase your database capacity to <strong>5 GB</strong> and enable full PDF uploads!
                    </p>
                    <button
                      type="button"
                      onClick={handleUpgrade}
                      disabled={upgrading}
                      className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:opacity-95 text-black font-extrabold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      {upgrading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-black" />
                          <span>Unlocking 5 GB...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5 fill-current text-black" />
                          <span>Upgrade to Premium (5 GB)</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
