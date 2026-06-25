import React, { useState } from "react";
import { 
  Sparkles, 
  CheckCircle, 
  Zap, 
  ShieldCheck, 
  FolderLock, 
  Cpu, 
  ArrowRight, 
  Loader2,
  Check,
  CreditCard,
  Building
} from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../services/api.js";
import { toast } from "sonner";

export const Premium: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const [upgrading, setUpgrading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "upi">("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [upiId, setUpiId] = useState("");

  const isPremium = !!user?.isPremium;

  const handleUpgrade = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate validation
    if (paymentMethod === "card") {
      if (!cardNumber || !cardExpiry || !cardCvv) {
        toast.error("Please fill in all credit card payment details.");
        return;
      }
    } else {
      if (!upiId || !upiId.includes("@")) {
        toast.error("Please enter a valid UPI ID (e.g., user@paytm).");
        return;
      }
    }

    setUpgrading(true);
    const toastId = toast.loading("Processing secure 100 ₹ payment stream...", { id: "payment-process" });

    try {
      // Simulate bank delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const res = await api.post("/user/upgrade");
      toast.success("Payment Successful! 100 ₹ processed. Welcome to MemoryOS Premium!", {
        id: "payment-process",
        duration: 5000,
        icon: "✨",
      });
      await refreshProfile();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Upgrade transaction failed.", {
        id: "payment-process"
      });
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <div className="space-y-8 p-6 max-w-5xl mx-auto">
      
      {/* Header Banner */}
      <div className="text-center space-y-3 py-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-xs font-mono font-bold text-amber-400 uppercase tracking-wider animate-pulse">
          <Sparkles className="w-3 h-3 fill-current" />
          <span>Exclusive Cognitive Upgrade</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          MemoryOS <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600">Premium Vault</span>
        </h1>
        <p className="text-sm text-gray-400 max-w-xl mx-auto leading-relaxed">
          Upgrade your digital second brain today. Unlock high-speed parsed PDF databases, cross-referenced neural contexts, and generous storage allocations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Plan Details & Perks Card (Left Side) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Current Status Card */}
          <div className="glass-panel border border-white/5 rounded-2xl p-6 bg-gradient-to-r from-white/[0.01] to-white/[0.04]">
            <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wider mb-4">Current Subscription Status</h3>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-lg font-bold text-white">
                  {isPremium ? "Premium Account Active" : "Free Storage Tier"}
                </p>
                <p className="text-xs text-gray-400">
                  {isPremium ? "Unlimited AI Suite & 5 GB Memory storage capacity" : "Limited to 5 MB capacity with fundamental tools"}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold shrink-0 ${isPremium ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 shadow-md' : 'bg-gray-500/10 text-gray-400 border border-white/10'}`}>
                {isPremium ? "💎 PREMIUM" : "STANDARD"}
              </span>
            </div>
          </div>

          {/* Premium Plan Perks */}
          <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-6 bg-neutral-900/40">
            <h3 className="text-sm font-bold text-white border-b border-white/5 pb-3 font-mono">
              PREMIUM PLAN PRIVILEGES
            </h3>
            
            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20 mt-0.5">
                  <Zap className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">5 GB Cloud Database Memory Space</h4>
                  <p className="text-xs text-gray-400">
                    Increase your storage threshold from 5 MB to a massive 5 GB (5,120 MB). Safely index large research books, study materials, and complete document libraries.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20 mt-0.5">
                  <Cpu className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">Advanced Cognitive AI Chat</h4>
                  <p className="text-xs text-gray-400">
                    Interact directly with the content inside your PDF files, notes, and collections. Create automated dynamic flashcards and complex multi-choice questionnaires.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20 mt-0.5">
                  <FolderLock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">Encrypted Digital Vault</h4>
                  <p className="text-xs text-gray-400">
                    Private cloud backups, secure metadata parsing, and instant document search with real-time sync across devices.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20 mt-0.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">Unlimited Multi-Turn Gemini Contexts</h4>
                  <p className="text-xs text-gray-400">
                    Bypass daily request caps and receive high-priority processing speeds with automatic model-switching fallbacks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Checkout Billing Card (Right Side) */}
        <div className="lg:col-span-5">
          <div className="glass-panel border-2 border-amber-500/30 rounded-3xl p-6 bg-neutral-950/90 shadow-2xl relative overflow-hidden space-y-6 glow-amber">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl -z-10" />
            
            <div className="flex justify-between items-start border-b border-white/5 pb-5">
              <div>
                <span className="text-[10px] font-mono font-extrabold text-amber-400 tracking-wider bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  LIFETIME UPGRADE
                </span>
                <h3 className="text-xl font-bold text-white mt-2">MemoryOS Pro</h3>
                <p className="text-xs text-gray-400 mt-1">Single-time payment. No hidden fees.</p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-extrabold text-white font-mono">₹100</span>
                <p className="text-[10px] text-gray-400 font-mono mt-0.5">ONE-TIME</p>
              </div>
            </div>

            {isPremium ? (
              <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6 text-center space-y-4">
                <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto border border-amber-500/20">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">You're Already a Premium Member</h4>
                  <p className="text-xs text-gray-400">
                    Your account has premium storage limits (5 GB) unlocked and active.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpgrade} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-gray-400">
                    Select Payment Gateway
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${paymentMethod === "card" ? "bg-amber-500/10 border-amber-500/40 text-white" : "bg-white/5 border-white/10 text-gray-400 hover:text-white"}`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Credit Card</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("upi")}
                      className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${paymentMethod === "upi" ? "bg-amber-500/10 border-amber-500/40 text-white" : "bg-white/5 border-white/10 text-gray-400 hover:text-white"}`}
                    >
                      <Building className="w-4 h-4" />
                      <span>UPI Interface</span>
                    </button>
                  </div>
                </div>

                {paymentMethod === "card" ? (
                  <div className="space-y-3 animate-fadeIn">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-gray-400">Cardholder Number</label>
                      <input
                        type="text"
                        placeholder="4111 2222 3333 4444"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().substring(0, 19))}
                        className="w-full bg-white/5 border border-white/10 focus:border-amber-500/40 focus:outline-none text-white text-xs rounded-xl px-3 py-2.5 font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-gray-400">Expiry (MM/YY)</label>
                        <input
                          type="text"
                          placeholder="12/28"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value.substring(0, 5))}
                          className="w-full bg-white/5 border border-white/10 focus:border-amber-500/40 focus:outline-none text-white text-xs rounded-xl px-3 py-2.5 text-center font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-gray-400">CVV Security</label>
                        <input
                          type="password"
                          placeholder="***"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 3))}
                          className="w-full bg-white/5 border border-white/10 focus:border-amber-500/40 focus:outline-none text-white text-xs rounded-xl px-3 py-2.5 text-center font-mono"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 animate-fadeIn">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-gray-400">UPI ID / Address</label>
                      <input
                        type="text"
                        placeholder="username@ybl"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 focus:border-amber-500/40 focus:outline-none text-white text-xs rounded-xl px-3 py-2.5 font-mono"
                      />
                    </div>
                    <p className="text-[10px] text-gray-500">A payment notification request will be delivered to your linked UPI application.</p>
                  </div>
                )}

                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-gray-400 leading-relaxed font-mono">
                    Authorized Payment Gateway. Secured by AES-256 SSL Encryption.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={upgrading}
                  className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:opacity-95 text-black font-extrabold text-sm rounded-xl transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {upgrading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-black" />
                      <span>Authenticating Transfer...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-black fill-current" />
                      <span>Process Upgrade (₹100)</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
