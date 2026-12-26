import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Globe,
  Calendar,
  CreditCard,
  ChevronLeft,
  Award,
  Users,
  Info,
  Shield,
  Smartphone,
  Gift,
  Send,
  Video,
} from "lucide-react";

import { useHostDetails } from "../Hooks/useHostDetails";
import type { UserDetails } from "../types/UserDetails";

interface ActiveAddOn {
  id: string;
  name: string;
  originalCategory?: string;
}

interface HostUserExtras {
  activeAddOns?: Record<string, ActiveAddOn>;
  deviceIds?: string[];
  fcmTokens?: Record<string, unknown>;
  intervalGiftsSent?: number;
  totalSent?: number;
  intervalRewardsClaimed?: number;
  activeSession?: {
    sessionId?: string;
    deviceId?: string;
    loggedInAt?: unknown;
  };
}

const HostDetailsPage: React.FC = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useHostDetails(userId as string);
  const host = data?.application;
  const user = data?.user;


  if (isLoading) return <SkeletonLoader />;

  if (isError || !host)
    return (
      <div className="text-center py-20 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm mx-auto max-w-lg">
        <p className="text-rose-500 font-black uppercase tracking-widest text-xs">
          Data Sync Error
        </p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-tighter"
        >
          Go Back
        </button>
      </div>
    );

  const statusStyles = {
    pending: "bg-amber-50 text-amber-600 border-amber-100",
    approved: "bg-emerald-50 text-emerald-600 border-emerald-100",
    rejected: "bg-rose-50 text-rose-600 border-rose-100",
  };
  const formatDate = (timestamp: unknown, fallback = "N/A") => {
    const ts = timestamp as { toDate?: () => Date; _seconds?: number } | null | undefined;
    const date = ts?.toDate?.() || (ts?._seconds ? new Date(ts._seconds * 1000) : null);
    return date ? date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : fallback;
  };
  const hostUser = user as (UserDetails & HostUserExtras) | null;
  const activeAddOns = Object.values(hostUser?.activeAddOns || {});
  const deviceIds = hostUser?.deviceIds || [];
  const fcmTokenCount = Object.keys(hostUser?.fcmTokens || {}).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-6 pb-20 p-4 sm:p-0"
    >
      {/* --- Top Navigation --- */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="group flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-all font-black text-[10px] uppercase tracking-[0.2em]"
        >
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-slate-100 shadow-sm group-hover:bg-slate-900 group-hover:text-white transition-all">
            <ChevronLeft size={16} />
          </div>
          Return
        </button>
        <div
          className={`px-4 py-2 rounded-2xl border text-[10px] font-black uppercase tracking-[0.2em] shadow-sm ${statusStyles[host.status as keyof typeof statusStyles]}`}
        >
          {host.status} Phase
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* --- Left Panel --- */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-24 bg-slate-50 -z-0 opacity-50" />
            <div className="relative z-10">
              <img
                src={user?.photoUrl || host.selfieUrl || "/placeholder.png"}
                className="w-44 h-44 object-cover rounded-[2.5rem] mx-auto border-[6px] border-white shadow-2xl"
                alt="Profile"
                onError={(event) => {
                  event.currentTarget.src = "/placeholder.png";
                }}
              />
              <h2 className="mt-6 text-2xl font-black text-slate-900 tracking-tighter leading-none">
                {user?.displayName || "New Applicant"}
              </h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3 bg-slate-50 inline-block px-3 py-1 rounded-lg">
                UID: {user?.displayId || host.idNumber || "N/A"}
              </p>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <CreditCard size={80} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-2">
              Available Balance
            </p>
            <h3 className="text-4xl font-black tracking-tighter">
              {user?.balance?.toLocaleString() || 0}
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-widest">
              Global Coins
            </p>
          </div>
        </div>

        {/* --- Right Panel: Detailed Info --- */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-10 py-8 border-b border-slate-50 flex items-center gap-3">
              <div className="w-2 h-2 bg-slate-900 rounded-full animate-pulse" />
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">
                Core Credentials
              </h3>
            </div>

            <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
              <InfoItem
                icon={<Mail size={16} />}
                label="System Email"
                value={user?.email || host.email}
              />
              <GlobeItem
                country={user?.country || host.country}
                flag={user?.countryFlagEmoji}
              />

              <InfoItem
                icon={<Calendar size={16} />}
                label="Birth Date"
                value={formatDate(user?.dob)}
              />
              <InfoItem
                icon={<Shield size={16} />}
                label="Gender"
                value={host?.gender || user?.gender || "N/A"}
              />
              <InfoItem
                icon={<Award size={16} />}
                label="Last Login"
                value={formatDate(user?.lastLogin, "Never")}
              />
              <InfoItem
                icon={<UserCircleIcon />}
                label="Host Display ID"
                value={user?.displayId || host.idNumber || "N/A"}
              />
              <InfoItem
                icon={<Smartphone size={16} />}
                label="Application Device"
                value={host.deviceId || "N/A"}
              />
              <InfoItem
                icon={<Calendar size={16} />}
                label="Account Created"
                value={formatDate(user?.createdAt)}
              />
              <InfoItem
                icon={<Calendar size={16} />}
                label="Application Updated"
                value={formatDate(host.updatedAt)}
              />

              <div className="col-span-full pt-4">
                <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] mb-3 flex items-center gap-2">
                  <Info size={12} /> Biography
                </p>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    {user?.bio || "No biography provided by the user."}
                  </p>
                </div>
              </div>

              {/* Win History Section */}
              <div className="col-span-full pt-4">
                <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] mb-3">
                  Win History Sequence
                </p>
                <div className="flex flex-wrap gap-2">
                  {user?.winHistory && user.winHistory.length > 0 ? (
                    user.winHistory.map((w: number, idx: number) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-slate-900 text-white text-[10px] font-black rounded-lg"
                      >
                        {w}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] font-bold text-slate-400 uppercase italic">
                      No history available
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Social Stats Row */}
          <div className="grid grid-cols-2 gap-6">
            <StatCard
              icon={<Users size={20} />}
              label="Audience"
              value={user?.followerCount || 0}
              color="text-slate-900"
            />
            <StatCard
              icon={<Award size={20} />}
              label="Following"
              value={user?.followingCount || 0}
              color="text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <DetailPanel title="Host Application">
              <InfoItem icon={<Shield size={16} />} label="Application Status" value={host.status || "N/A"} />
              <InfoItem icon={<Video size={16} />} label="Host Type" value={host.hostType || "N/A"} />
              <InfoItem icon={<Calendar size={16} />} label="Submitted" value={formatDate(host.submittedAt)} />
              <InfoItem icon={<Smartphone size={16} />} label="Registered Device" value={host.deviceId || "N/A"} />
              <InfoItem icon={<Info size={16} />} label="Agency Code" value={host.agencyCode || "N/A"} />
            </DetailPanel>
            <DetailPanel title="Activity & Session">
              <InfoItem icon={<Gift size={16} />} label="Interval Gifts Sent" value={(hostUser?.intervalGiftsSent ?? 0).toLocaleString()} />
              <InfoItem icon={<Send size={16} />} label="Total Sent" value={(hostUser?.totalSent ?? 0).toLocaleString()} />
              <InfoItem icon={<Award size={16} />} label="Reward Claims" value={(hostUser?.intervalRewardsClaimed ?? 0).toLocaleString()} />
              <InfoItem icon={<Smartphone size={16} />} label="Known Devices" value={`${deviceIds.length} device(s)`} />
              <InfoItem icon={<Shield size={16} />} label="FCM Tokens" value={`${fcmTokenCount} token(s)`} />
            </DetailPanel>
          </div>

          <div className="rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-sm">
            <p className="mb-4 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Session & Add-ons</p>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4 text-xs text-slate-600">
                <p className="font-black uppercase text-slate-400">Active Session</p>
                <p className="mt-2 break-all font-bold">{hostUser?.activeSession?.sessionId || "No active session"}</p>
                <p className="mt-1 break-all text-[10px]">Device: {hostUser?.activeSession?.deviceId || "N/A"}</p>
                <p className="mt-1 text-[10px]">Login: {formatDate(hostUser?.activeSession?.loggedInAt, "N/A")}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 text-xs text-slate-600">
                <p className="font-black uppercase text-slate-400">Active Add-ons</p>
                {activeAddOns.length ? activeAddOns.map((addOn) => <p key={addOn.id} className="mt-2 font-bold">{addOn.name} ({addOn.originalCategory})</p>) : <p className="mt-2 font-bold">No active add-ons</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const GlobeItem = ({ country, flag }: { country?: string; flag?: string }) => (
  <InfoItem
    icon={<Globe size={16} />}
    label="Origin"
    value={`${country || "N/A"} ${flag || ""}`}
  />
);

const UserCircleIcon = () => <Users size={16} />;

const DetailPanel = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="space-y-5 rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-sm">
    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{title}</p>
    {children}
  </div>
);

const SkeletonLoader = () => (
  <div className="max-w-6xl mx-auto space-y-6 p-4 sm:p-0 animate-pulse">
    <div className="flex justify-between items-center">
      <div className="w-24 h-8 bg-slate-200 rounded-full" />
      <div className="w-32 h-8 bg-slate-200 rounded-full" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-6">
        <div className="h-[400px] bg-slate-100 rounded-[3rem]" />
        <div className="h-32 bg-slate-100 rounded-[3rem]" />
      </div>
      <div className="lg:col-span-8 space-y-6">
        <div className="h-[500px] bg-slate-100 rounded-[3rem]" />
        <div className="grid grid-cols-2 gap-6">
          <div className="h-28 bg-slate-100 rounded-[2.5rem]" />
          <div className="h-28 bg-slate-100 rounded-[2.5rem]" />
        </div>
      </div>
    </div>
  </div>
);

const InfoItem = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="flex items-start gap-4 group">
    <div className="mt-1 text-slate-300 group-hover:text-slate-900 transition-colors">
      {icon}
    </div>
    <div>
      <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] leading-none mb-2">
        {label}
      </p>
      <p className="text-[13px] font-bold text-slate-700 tracking-tight">
        {value}
      </p>
    </div>
  </div>
);

const StatCard = ({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) => (
  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-between group hover:border-slate-900 transition-all cursor-default">
    <div>
      <p className="text-3xl font-black text-slate-900 tracking-tighter">
        {value.toLocaleString()}
      </p>
      <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mt-1">
        {label}
      </p>
    </div>
    <div
      className={`${color} opacity-20 group-hover:opacity-100 transition-all`}
    >
      {icon}
    </div>
  </div>
);

export default HostDetailsPage;
