import React, {
  useState,
  useMemo,
  useCallback,
  Suspense,
  useTransition,
} from "react";
import { Menu, X, LogOut, UserCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import LoadingSpinner from "../Component/LoadingSpinner";
import Unauthorized from "../Pages/Unauthorized";
import { toast } from "react-toastify";
import { navItems } from "../constants/menuItems";
import { useAuth } from "../provider/useAuth";
import nprogress from "nprogress";
import ErrorBoundary from "../Component/ErrorBoundary";
interface NavItem {
  path: string;
  name: string;
  icon: React.ReactNode;
  roles?: string[];
}

interface User {
  displayName?: string;
  name?: string;
  role: string;
}

const SidebarContent = React.memo(
  ({
    isMobile = false,
    user,
    filteredNavItems,
    setOpen,
    handleNav,
    preloadRoute,
  }: {
    isMobile?: boolean;
    user: User;
    filteredNavItems: NavItem[];
    setOpen: (val: boolean) => void;
    handleNav: (path: string) => void;
    preloadRoute: (path: string) => void;
  }) => (
    <div className="flex flex-col h-full py-6">
      <div className="flex items-center gap-3 px-8 mb-8 shrink-0">
        <img
          src={`${import.meta.env.BASE_URL}talivelogo.jpeg`}
          alt="TA Live logo"
          width={40}
          height={40}
          className="w-10 h-10 shrink-0 rounded-xl object-contain shadow-lg"
        />
        <h1 className="text-xl font-black text-slate-800 tracking-tight">
          TA Live Agency Portal
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 space-y-1 custom-scrollbar">
        {filteredNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onMouseEnter={() => preloadRoute(item.path)}
            onClick={(e) => {
              e.preventDefault();
              if (isMobile) setOpen(false);
              handleNav(item.path);
            }}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                isActive
                  ? "bg-slate-900 text-white shadow-md shadow-slate-200"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
          >
            <span className="transition-transform duration-300 group-hover:scale-110 shrink-0">
              {item.icon}
            </span>
            <span className="font-bold text-sm tracking-wide truncate">
              {item.name}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Profile Section - Original Design Restored */}
      <div className="px-4 mt-4 shrink-0">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-slate-200 shrink-0">
              <UserCircle size={18} className="text-slate-400" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-black text-slate-800 truncate">
                {user?.displayName || user?.name}
              </p>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">
                {user?.role === "agency-seller"
                  ? "Seller Agent"
                  : "Main Agency"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  ),
);

export default function DashboardLayout() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const [isPending, startTransition] = useTransition();

  const preloadRoute = useCallback((path: string) => {
    switch (path) {
      case "/":
        import("../Pages/AgencyDashboard");
        break;
      case "host/pending":
        import("../Pages/PendingHost");
        break;
      case "salary":
        import("../Pages/SalarySheetTable");
        break;
      case "reseller/topup":
        import("../Pages/TopUpCoinForm");
        break;
      case "host/rejected":
        import("../Pages/RejectedHost");
        break;
      case "host/info":
        import("../Pages/HostInfo");
        break;
      case "host/list":
        import("../Pages/Hostlist");
        break;
      case "agency/profile":
        import("../Pages/ProfilePage");
        break;
      case "reseller/refund-coin":
        import("../Pages/CoinHistory");
        break;
    }
  }, []);

  const fallback = useMemo(() => <LoadingSpinner />, []);
  const allowedRoles = useMemo(() => ["agency", "agency-seller"], []);

  const filteredNavItems = useMemo(() => {
    return navItems.filter((item) => item.roles.includes(user?.role || ""));
  }, [user?.role]);

  const handleNav = useCallback(
    (path: string) => {
      setOpen(false);
      nprogress.start();
      setTimeout(() => {
        startTransition(() => {
          navigate(path);
          nprogress.done();
        });
      }, 100);
    },
    [navigate],
  );

  const handleLogout = () => {
    logout();
    toast.success(`Agency Account Logout Successfully`);
  };

  if (loading) return fallback;
  if (!user || !allowedRoles.includes(user.role)) return <Unauthorized />;

  return (
    <div className="flex h-screen bg-bg-main overflow-hidden font-sans antialiased">
      <aside className="hidden md:flex w-72 bg-white border-r border-slate-100 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20">
        <SidebarContent
          user={user}
          filteredNavItems={filteredNavItems}
          setOpen={setOpen}
          handleNav={handleNav}
          preloadRoute={preloadRoute}
        />
      </aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                type: "tween",
                ease: "circOut",
                duration: 0.3,
              }}
              className="fixed top-0 left-0 h-full w-72 bg-white z-50 md:hidden shadow-2xl"
            >
              <button
                onClick={() => setOpen(false)}
                className="absolute top-6 right-4 p-2 text-slate-400 hover:text-slate-900"
              >
                <X size={20} />
              </button>
              <SidebarContent
                isMobile
                user={user}
                filteredNavItems={filteredNavItems}
                setOpen={setOpen}
                handleNav={handleNav}
                preloadRoute={preloadRoute}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0 relative h-screen">
        {/* Header - Welcome Back UI exactly as originally designed */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setOpen(true)}
              className="md:hidden p-2 hover:bg-slate-50 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <div className="hidden sm:block text-left">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
                {isPending ? "Loading..." : "Dashboard"}
              </h2>
              <p className="text-lg font-black text-slate-800 leading-none">
                Welcome Back, {user?.name}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-xl font-bold text-sm transition-all border border-slate-100 group active:scale-95"
          >
            <LogOut
              size={16}
              className="group-hover:-translate-x-1 transition-transform"
            />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-2 md:p-4 custom-scrollbar bg-bg-main">
          <div className="max-w-7xl mx-auto text-left">
            <ErrorBoundary>
              <Suspense fallback={fallback}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
}
