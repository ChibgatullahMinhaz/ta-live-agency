import { lazy } from "react";

// Lazy Pages
export const DashboardLayout = lazy(() => import("../Layouts/DashboardLayout"));
export const LoginAgency = lazy(() => import("../Pages/LoginAgency"));
export const AgencyDashboard = lazy(() => import("../Pages/AgencyDashboard"));
export const PendingHost = lazy(() => import("../Pages/PendingHost"));
export const SalarySheetTable = lazy(() => import("../Pages/SalarySheetTable"));
export const TopUpCoinForm = lazy(() => import("../Pages/TopUpCoinForm"));
export const RejectedHost = lazy(() => import("../Pages/RejectedHost"));
export const HostInfo = lazy(() => import("../Pages/HostInfo"));
export const HostList = lazy(() => import("../Pages/Hostlist"));
export const HostDetailsPage = lazy(() => import("../Pages/HostDetailsPage"));
export const ProfilePage = lazy(() => import("../Pages/ProfilePage"));
export const CoinHistory = lazy(() => import("../Pages/CoinHistory"));
export const NotFound = lazy(() => import("../Pages/NotFound"));
export const Unauthorized = lazy(() => import("../Pages/Unauthorized"));
export const IsSeller = lazy(() => import("./IsSeller"));
