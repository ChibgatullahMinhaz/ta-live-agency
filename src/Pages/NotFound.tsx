import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ArrowLeft, Ghost } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-6 font-sans overflow-hidden">
      <div className="relative max-w-2xl w-full text-center">
        {/* Background Decorative Element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-0">
          <h1 className="text-[15rem] md:text-[25rem] font-black text-slate-100/50 select-none tracking-tighter">
            404
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative z-10 space-y-8"
        >
          {/* Animated Icon */}
          <motion.div
            animate={{ y: [0, -20, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="flex justify-center"
          >
            <div className="w-24 h-24 bg-white rounded-[2.5rem] shadow-xl shadow-slate-200 border border-slate-100 flex items-center justify-center text-slate-900">
              <Ghost size={48} strokeWidth={1.5} />
            </div>
          </motion.div>

          <div className="space-y-3">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter uppercase">
              Lost in Space?
            </h2>
            <p className="text-slate-400 font-bold text-[10px] md:text-xs uppercase tracking-[0.4em] max-w-sm mx-auto leading-relaxed">
              The page you are looking for has been moved or doesn't exist in
              our system.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {/* Back Button */}
            <button
              onClick={() => navigate(-1)}
              className="group flex items-center gap-3 px-8 py-4 bg-white border-2 border-slate-100 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] text-slate-500 hover:border-slate-900 hover:text-slate-900 transition-all shadow-sm active:scale-95"
            >
              <ArrowLeft
                size={16}
                className="group-hover:-translate-x-1 transition-transform"
              />
              Go Back
            </button>

            {/* Home Button */}
            <button
              onClick={() => navigate("/")}
              className="group flex items-center gap-3 px-10 py-4 bg-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] text-white shadow-2xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95"
            >
              <Home size={16} />
              Return Home
            </button>
          </div>
        </motion.div>

        {/* Bottom Status Tag */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-20"
        >
          <span className="px-4 py-1.5 bg-rose-50 text-rose-500 border border-rose-100 rounded-full text-[9px] font-black uppercase tracking-widest">
            Error Code: 0x404_NOT_FOUND
          </span>
        </motion.div>
      </div>
    </div>
  );
}
