import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldAlert, Lock, ArrowLeft, Home, UserX } from "lucide-react";

export default function Unauthorized() {
  const navigate = useNavigate();
  const [sessionId] = useState(() =>
    Math.random().toString(16).slice(2, 10).toUpperCase(),
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4 font-sans overflow-hidden">
      <div className="max-w-md w-full relative">
        {/* Decorative Background Icon */}
        <div className="absolute -top-20 -right-20 opacity-[0.03] -z-0">
          <ShieldAlert size={300} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-[3rem] border border-slate-100 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.08)] p-10 text-center relative z-10"
        >
          {/* Animated Shield Icon */}
          <motion.div
            initial={{ rotateY: 180 }}
            animate={{ rotateY: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-24 h-24 bg-rose-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-rose-100 shadow-inner"
          >
            <div className="relative">
              <ShieldAlert size={48} className="text-rose-500" />
              <motion.div
                animate={{ opacity: [1, 0, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute -top-1 -right-1"
              >
                <Lock size={20} className="text-slate-900 fill-white" />
              </motion.div>
            </div>
          </motion.div>

          <div className="space-y-4">
            <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
              Access Denied
            </h1>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-lg text-white">
              <UserX size={14} />
              <span className="text-[9px] font-black uppercase tracking-[0.2em]">
                Restricted Area
              </span>
            </div>

            <p className="text-slate-400 font-bold text-[11px] uppercase tracking-widest leading-relaxed pt-2">
              Your current account level does not have the necessary permissions
              to view this resource.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {/* Primary Action */}
            <button
              onClick={() => navigate("/")}
              className="w-full flex items-center justify-center gap-3 py-5 bg-slate-900 text-white rounded-[1.8rem] font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-[0.97]"
            >
              <Home size={16} />
              Back to Dashboard
            </button>

            {/* Secondary Action */}
            <button
              onClick={() => navigate(-1)}
              className="w-full flex items-center justify-center gap-3 py-4 bg-white border-2 border-slate-50 text-slate-400 rounded-[1.8rem] font-black text-[10px] uppercase tracking-[0.3em] hover:text-slate-900 hover:border-slate-100 transition-all"
            >
              <ArrowLeft size={16} />
              Previous Page
            </button>
          </div>
        </motion.div>

        {/* Footer Note */}
        <p className="mt-8 text-center text-[9px] font-black text-slate-300 uppercase tracking-[0.4em]">
          Security System Active • Session ID: {sessionId}
        </p>
      </div>
    </div>
  );
}
