import React from "react";
import type { IconType } from "react-icons";
import { ArrowUpRight } from "lucide-react"; // একটি ছোট প্রিমিয়াম ইন্ডিকেটর

interface CardProps {
  title: string;
  Icon: IconType;
  count: number | string;
  Icon2: IconType;
  subTitle: string;
}

const HomeCard: React.FC<CardProps> = ({
  title,
  subTitle,
  Icon,
  Icon2,
  count,
}) => {
  return (
    <div className="premium-card p-6 relative group cursor-pointer overflow-hidden bg-white border border-slate-100 rounded-[2rem] shadow-premium transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_30px_60px_rgba(0,0,0,0.08)]">
      {/* Background Decorative Element (Subtle Glow) */}
      <div className="absolute -right-6 -top-6 w-24 h-24 bg-slate-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative z-10 space-y-6">
        {/* Header: Title & Icon */}
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <p className="text-[10px] uppercase font-black text-slate-400 tracking-[0.2em]">
              {title}
            </p>
            <div className="flex items-center gap-2">
              <h2 className="text-3xl font-black text-slate-800 tracking-tighter">
                {count}
              </h2>
              {/* গ্রোথ ইন্ডিকেটর হিসেবে একটি ছোট আইকন */}
              <ArrowUpRight
                size={16}
                className="text-green-500 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0"
              />
            </div>
          </div>

          <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-50 text-slate-900 border border-slate-100 shadow-sm group-hover:bg-slate-900 group-hover:text-white transition-colors duration-300">
            <Icon size={22} />
          </div>
        </div>

        {/* Footer: Subtitle & Secondary Icon */}
        <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-slate-100 rounded-lg text-slate-500">
              <Icon2 size={12} />
            </div>
            <p className="text-xs font-bold text-slate-500 italic">
              {subTitle}
            </p>
          </div>

          {/* একটি ছোট 'View' টেক্সট যা হোভার করলে দেখা যাবে */}
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            Details
          </span>
        </div>
      </div>
    </div>
  );
};

export default HomeCard;
