import { createBrowserRouter } from "react-router-dom";
import { PublicRoute } from "./PublicRoute";
import PrivateRoute from "./PrivateRoute";
import {
  DashboardLayout,
  LoginAgency,
  AgencyDashboard,
  PendingHost,
  SalarySheetTable,
  TopUpCoinForm,
  RejectedHost,
  HostInfo,
  HostList,
  HostDetailsPage,
  ProfilePage,
  CoinHistory,
  NotFound,
  Unauthorized,
  IsSeller,
} from "./lazyPages";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <PrivateRoute>
        <DashboardLayout />
      </PrivateRoute>
    ),
    children: [
      { index: true, element: <AgencyDashboard /> },
      { path: "host/pending", element: <PendingHost /> },
      { path: "salary", element: <SalarySheetTable /> },
      {
        path: "reseller/topup",
        element: (
          <IsSeller>
            <TopUpCoinForm />
          </IsSeller>
        ),
      },
      { path: "host/rejected", element: <RejectedHost /> },
      { path: "host/info", element: <HostInfo /> },
      { path: "host/list", element: <HostList /> },
      { path: "host/list/:userId", element: <HostDetailsPage /> },
      { path: "agency/profile", element: <ProfilePage /> },
      {
        path: "reseller/refund-coin",
        element: (
          <IsSeller>
            <CoinHistory />
          </IsSeller>
        ),
      },
    ],
  },
  {
    path: "/agency/login",
    element: (
      <PublicRoute>
        <LoginAgency />
      </PublicRoute>
    ),
  },
  { path: "unauthorized", element: <Unauthorized /> },
  { path: "*", element: <NotFound /> },
]);

export default router;
