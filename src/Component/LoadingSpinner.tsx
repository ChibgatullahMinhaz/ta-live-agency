import { useEffect } from "react";
import nprogress from "nprogress";
export default function LoadingSpinner() {
  useEffect(() => {
    nprogress.start();
    return () => {
      nprogress.done();
    };
  }, []);
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg-main space-y-6">
      <div className="relative flex items-center justify-center">
        {/* Outer Ring: static subtle border */}
        <div className="w-16 h-16 rounded-full border-[3px] border-slate-100 shadow-premium"></div>

        {/* Inner Spinning Ring: the actual loader */}
        <div className="absolute w-16 h-16 rounded-full border-[3px] border-transparent border-t-slate-900 animate-spin transition-all duration-500"></div>

        {/* Center Point: a small dot for extra detail */}
        <div className="absolute w-2 h-2 bg-slate-200 rounded-full animate-pulse"></div>
      </div>

      {/* Modern Text Loader */}
      <div className="text-center space-y-1">
        <p className="text-[10px] font-black text-slate-800 uppercase tracking-[0.4em] animate-pulse">
          Loading Portal
        </p>
        <p className="text-[9px] font-bold text-slate-400 italic">
          Preparing your workspace...
        </p>
      </div>

      {/* Decorative Bottom Bar */}
      <div className="w-24 h-[2px] bg-slate-100 rounded-full overflow-hidden relative">
        <div className="absolute inset-0 bg-slate-900 w-1/2 animate-[loading-bar_1.5s_infinite_ease-in-out]"></div>
      </div>

      <style>{`
        @keyframes loading-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
}
