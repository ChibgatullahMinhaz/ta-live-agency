import React, { type JSX } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../provider/useAuth";
type Props = { children: JSX.Element };

const PrivateRoute: React.ElementType = ({ children }: Props) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-600 text-lg">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/agency/login" state={{ from: location }} replace />;
  }

  const currentUser = user;
  const role = currentUser?.role.trim();
  const allowedRoles = ["agency", "agency-seller"];
  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" state={{ from: location }} replace />;
  }

  return children;
};

export default PrivateRoute;
