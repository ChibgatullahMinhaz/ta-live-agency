import { Clock, DollarSign, Info, Receipt, RefreshCcw } from "lucide-react";
import { BookDashed,  UserCircle, Users } from "lucide-react";

import { UserPlus } from "lucide-react";

export const navItems = [
  {
    name: "Dashboard",
    icon: <BookDashed size={18} />,
    path: "/",
    roles: ["agency-seller", "agency"],
  },
  {
    name: "Top-Up",
    path: "/reseller/topup",
    icon: <Receipt size={18} />,
    roles: ["agency-seller"],
  },
  {
    name: "Coin History",
    path: "/reseller/refund-coin",
    icon: <RefreshCcw size={18} />,
    roles: ["agency-seller"],
  },

  {
    name: "Pending Host",
    path: "/host/pending",
    icon: <Clock size={18} />,
    roles: ["agency", "agency-seller"],
  },
  {
    name: "Rejected Host",
    path: "/host/rejected",
    icon: <Clock size={18} />,
    roles: ["agency", "agency-seller"],
  },
  {
    name: "Host List",
    path: "/host/list",
    icon: <Users size={18} />,
    roles: ["agency", "agency-seller"],
  },

  {
    name: "Host Info",
    path: "/host/info",
    icon: <Info size={18} />,
    roles: ["agency", "agency-seller"],
  },
  {
    name: "Salary",
    path: "/salary",
    icon: <DollarSign size={18} />,
    roles: ["agency", "agency-seller"],
  },

  {
    name: "Profile",
    path: "/agency/profile",
    icon: <UserCircle size={18} />,
    roles: ["agency", "agency-seller"],
  },
];

//* dashboard menu
//* Dashboard quick links
export const dashboardData = [
  {
    title: "Dashboard",
    icon: BookDashed,
    link: "/",
    color: "text-indigo-500",
    roles: ["agency-seller", "agency"],
  },
  {
    title: "Top-Up",
    icon: Receipt,
    link: "/reseller/topup",
    color: "text-indigo-500",
    roles: ["agency-seller"],
  },
  {
    title: "Coin History",
    icon: RefreshCcw,
    link: "/reseller/refund-coin",
    color: "text-red-500",
    roles: ["agency-seller"],
  },
  {
    title: "Host List",
    icon: Users,
    link: "/host/list",
    color: "text-blue-600",
    roles: ["agency", "agency-seller"],
  },
  {
    title: "Pending Host",
    icon: UserPlus,
    link: "/host/pending",
    color: "text-teal-500",
    roles: ["agency", "agency-seller"],
  },
  {
    title: "Host Info",
    icon: Info,
    link: "/host/info",
    color: "text-purple-600",
    roles: ["agency", "agency-seller"],
  },
  {
    title: "Salary",
    icon: DollarSign,
    link: "/salary",
    color: "text-green-600",
    roles: ["agency", "agency-seller"],
  },
];
