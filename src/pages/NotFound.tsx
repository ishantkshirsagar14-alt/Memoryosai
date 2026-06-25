import React from "react";
import { Link } from "react-router-dom";
import { HelpCircle, ArrowLeft } from "lucide-react";

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center text-center p-6 space-y-6">
      <div className="p-4 bg-neon-cyan/10 text-neon-cyan rounded-full animate-bounce">
        <HelpCircle className="w-12 h-12" />
      </div>

      <div className="space-y-2">
        <h3 className="text-xl md:text-2xl font-display font-extrabold text-white">
          404: Context Coordinates Not Found
        </h3>
        <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
          The brain coordinates you tried to access are currently outside our active index memory registers. Return to safety.
        </p>
      </div>

      <Link
        to="/"
        className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold rounded-xl transition-all"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
};
