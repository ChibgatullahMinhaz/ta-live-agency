import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Loader2,
  UploadCloud,
  ShieldCheck,
  Mail,
  Wallet,
  Diamond,
  Globe,
  User2,
  Calendar,
} from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../provider/useAuth";
import { useCombinedProfile } from "../Hooks/useUserProfile";

const ProfilePage: React.FC = () => {
  const { user: authUser } = useAuth();

  const { data: profileData, isLoading: profileLoading } = useCombinedProfile();

  const [isUploading, setIsUploading] = useState(false);

  const user = profileData?.userProfile;
  const agency = profileData?.agencyProfile;

  if (!authUser) {
    return (
      <div className="flex justify-center items-center min-h-screen text-slate-500 font-medium">
        Checking authentication...
      </div>
    );
  }

  if (profileLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-slate-500 font-black tracking-widest animate-pulse text-xs uppercase">
        LOADING COMPREHENSIVE PROFILE...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen text-red-500 font-bold">
        User profile data not found!
      </div>
    );
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      toast.error("Image size must be less than 2MB");
      return;
    }

    setIsUploading(true);
    try {
      console.log("--- New Agency Logo Data ---");
      console.log("File Object:", file);
      console.log("Size:", (file.size / 1024).toFixed(2), "KB");
      toast.info("Image data logged in console!");
    } catch {
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const formatProfileDate = (dateVal: unknown) => {
    if (!dateVal) return "N/A";
    const seconds = (dateVal as { _seconds?: number })._seconds;
    const d = seconds
      ? new Date(seconds * 1000)
      : new Date(dateVal as string | number | Date);
    return isNaN(d.getTime()) ? "N/A" : d.toLocaleDateString();
  };

  return (
    <motion.div
      className="md:p-10 max-w-7xl mx-auto space-y-12 bg-[#fcfcfd]"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 rounded-[2.5rem] p-4 md:p-12 grid md:grid-cols-3 gap-10 items-center">
        {/* Profile Avatar */}
        <div className="flex flex-col items-center text-center">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <img
              src={user.photoUrl || "https://via.placeholder.com/150"}
              alt={user.displayName || "User"}
              className="w-40 h-40 object-cover rounded-full shadow-md border-4 border-white relative z-10"
            />
          </div>

          <h2 className="mt-6 text-3xl font-black text-slate-800">
            {user.displayName || "N/A"}
          </h2>
          <p className="text-slate-400 font-medium">
            @{user.displayId || "username"}
          </p>
        </div>

        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-8 bg-slate-50/50 p-8 rounded-4xl border border-slate-50">
          <InfoItem
            icon={<Mail size={16} />}
            label="Email Address"
            value={user.email}
          />
          <InfoItem
            icon={<Wallet size={16} />}
            label="Wallet Balance"
            value={`${user.balance || 0} Coins`}
            color="text-indigo-600"
          />
          <InfoItem
            icon={<Diamond size={16} />}
            label="Diamonds"
            value={user.diamonds || 0}
            color="text-purple-600"
          />
          <InfoItem
            icon={<Globe size={16} />}
            label="Country"
            value={`${user.country || "N/A"} ${user.countryFlagEmoji || ""}`}
          />
          <InfoItem
            icon={<User2 size={16} />}
            label="Gender"
            value={user.gender || "N/A"}
            isCapitalize
          />
          <InfoItem
            icon={<Calendar size={16} />}
            label="Date of Birth"
            value={formatProfileDate(user.dob)}
          />
          <div className="sm:col-span-2 space-y-1">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Bio
            </p>
            <p className="text-slate-700 italic text-sm">
              {user.bio || "No bio available."}
            </p>
          </div>
        </div>
      </div>

      {agency && (
        <div className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 rounded-[2.5rem] p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-center gap-12">
            {/* Agency Logo Upload */}
            <div className="relative group shrink-0">
              <div className="w-44 h-44 rounded-4xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden relative transition-all duration-300 group-hover:border-slate-900">
                {agency.logoUrl ? (
                  <img
                    src={agency.logoUrl}
                    alt="Agency Logo"
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <div className="text-center">
                    <UploadCloud
                      className="mx-auto text-slate-300 mb-2"
                      size={40}
                    />
                    <p className="text-[10px] font-black text-slate-400 uppercase">
                      No Logo
                    </p>
                  </div>
                )}

                <label className="absolute inset-0 bg-slate-900/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 cursor-pointer backdrop-blur-[2px]">
                  {isUploading ? (
                    <Loader2 className="text-white animate-spin" size={28} />
                  ) : (
                    <>
                      <Camera className="text-white mb-2" size={28} />
                      <span className="text-[10px] text-white font-black uppercase tracking-tighter text-center px-4">
                        Change Agency Logo
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={isUploading}
                  />
                </label>
              </div>
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] px-3 py-1 rounded-full font-black tracking-widest shadow-lg">
                MAX 2MB
              </div>
            </div>

            <div className="flex-1 space-y-8 w-full">
              <div className="flex justify-between items-start border-b border-slate-100 pb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <ShieldCheck size={14} className="text-green-500" />
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                      Official Agency
                    </p>
                  </div>
                  <h2 className="text-4xl font-black text-slate-800 tracking-tight">
                    {agency.name || "N/A"}
                  </h2>
                </div>
                <div className="bg-green-50 px-4 py-2 rounded-2xl border border-green-100">
                  <p className="text-[10px] text-green-600 font-bold uppercase mb-0.5">
                    Role
                  </p>
                  <p className="text-green-700 font-black text-sm capitalize">
                    {agency.role || "N/A"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                <DetailBox
                  label="Agency ID"
                  value={agency.agencyId || "N/A"}
                  isMono
                />
                <DetailBox
                  label="Wallet"
                  value={`${agency.balance || 0} Coins`}
                  isGreen
                />
                <DetailBox
                  label="Joined Since"
                  value={formatProfileDate(agency.createdAt)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

interface InfoItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | number | undefined;
  color?: string;
  isCapitalize?: boolean;
}

const InfoItem = ({
  icon,
  label,
  value,
  color = "text-slate-800",
  isCapitalize = false,
}: InfoItemProps) => (
  <div className="space-y-1">
    <div className="flex items-center gap-1.5 text-slate-400">
      {icon}
      <p className="text-[10px] uppercase font-bold tracking-wider">{label}</p>
    </div>
    <p
      className={`text-sm font-bold ${color} ${isCapitalize ? "capitalize" : ""}`}
    >
      {value || "N/A"}
    </p>
  </div>
);

const DetailBox = ({
  label,
  value,
  isMono = false,
  isGreen = false,
}: {
  label: string;
  value: string | number;
  isMono?: boolean;
  isGreen?: boolean;
}) => (
  <div className="space-y-1">
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
      {label}
    </p>
    <p
      className={`text-lg font-black ${isMono ? "font-mono" : ""} ${isGreen ? "text-green-600" : "text-slate-800"}`}
    >
      {value}
    </p>
  </div>
);

export default ProfilePage;
