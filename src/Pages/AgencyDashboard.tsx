import { useMemo } from "react";
import { Link } from "react-router-dom";
import Unauthorized from "./Unauthorized";
import HomeCard from "../Component/UI/HomeCard";
import {
  Users,
  UserPlus,
  DollarSign,
  TrendingUp,
  LayoutDashboard,
  Calendar,
  Timer,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import { dashboardData } from "../constants/menuItems";
import { useAuth } from "../provider/useAuth";
import api from "../services/api.service";

export default function AgencyDashboard() {
  const { user, loading: authLoading } = useAuth();
  const allowedRoles = useMemo(() => ["agency", "agency-seller"], []);

  const { yearNum, monthNum, currentMonthName } = useMemo(() => {
    const now = new Date();
    return {
      yearNum: now.getUTCFullYear(),
      monthNum: now.getUTCMonth() + 1,
      currentMonthName: now.toLocaleString("default", { month: "long" }),
    };
  }, []);

  const { data: stats, isLoading: isDataLoading } = useQuery({
    queryKey: ["agency-dashboard-stats", user?.agencyId, yearNum, monthNum],
    queryFn: async () => {
      const response = await api.get(`/agency/dashboard-stats`, {
        params: {
          agencyId: user?.agencyId,
          year: yearNum,
          month: monthNum,
        },
        timeout: 0,
        withCredentials: true,
      });
      return response.data.data;
    },
    enabled: !!user?.agencyId,
  });

  if (authLoading) return null;
  if (!user || !allowedRoles.includes(user.role)) return <Unauthorized />;

  return (
    <div className="min-h-screen space-y-10 animate-in fade-in slide-in-from-bottom-3 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 bg-white shadow-premium rounded-[1.25rem] flex items-center justify-center border border-slate-50">
            <LayoutDashboard className="text-slate-900" size={28} />
          </div>
          <div className="text-left">
            <h1 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">
              Agency Insights
            </h1>
            <div className="flex items-center gap-2 text-slate-400 mt-1">
              <Calendar size={14} />
              <p className="text-xs font-bold uppercase tracking-widest leading-none">
                {currentMonthName} {yearNum} Performance
              </p>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-2 bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-premium">
          <div
            className={`w-2 h-2 rounded-full ${isDataLoading ? "bg-amber-500 animate-pulse" : "bg-green-500"}`}
          />
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
            {isDataLoading ? "Synchronizing Data..." : "System Synced"}
          </span>
        </div>
      </header>

      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-0.5 w-8 bg-slate-900" />
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-[0.3em]">
            Management Console
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {dashboardData
            .filter((item) => item.roles.includes(user.role))
            .map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link to={item.link} key={idx} className="group outline-none">
                  <div className="h-32 flex flex-col justify-center items-center p-4 bg-white border border-slate-100 rounded-[2.5rem] shadow-premium hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1.5 transition-all duration-300 active:scale-95">
                    <div className="mb-3 transform group-hover:scale-110 transition-transform duration-300">
                      <Icon className={`text-2xl ${item.color}`} />
                    </div>
                    <span className="text-[12px] font-black text-slate-700 text-center leading-tight uppercase tracking-tight">
                      {item.title}
                    </span>
                  </div>
                </Link>
              );
            })}
        </div>
      </section>
      {/* Stats Section - Data ekhon direct stats object theke ashbe */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <HomeCard
          title="Total Targets"
          count={
            isDataLoading ? "---" : stats?.totalTargets?.toLocaleString() || "0"
          }
          subTitle="Total gifts received"
          Icon={UserPlus}
          Icon2={TrendingUp}
        />
        <HomeCard
          title="Total Revenue"
          count={
            isDataLoading ? "---" : stats?.totalRevenue?.toLocaleString() || "0"
          }
          subTitle="Revenue based on live days"
          Icon={DollarSign}
          Icon2={TrendingUp}
        />
        <HomeCard
          title="Total Host"
          count={
            isDataLoading ? "---" : stats?.totalRoster?.toLocaleString() || "0"
          }
          subTitle="Total number of hosts"
          Icon={Users}
          Icon2={TrendingUp}
        />
        <HomeCard
          title="Active Hosts"
          count={isDataLoading ? "---" : stats?.totalActiveHosts || "0"}
          subTitle="This month Roster count"
          Icon={Users}
          Icon2={TrendingUp}
        />
        <HomeCard
          title="Valid Days"
          count={isDataLoading ? "---" : stats?.validDays || "0"}
          subTitle="Total valid days"
          Icon={Timer}
          Icon2={TrendingUp}
        />
      </section>
    </div>
  );
}
