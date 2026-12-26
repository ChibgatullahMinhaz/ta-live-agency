import type { JSX } from "react";
import { Navigate } from "react-router-dom";
import LoadingSpinner from "../Component/LoadingSpinner";
import { useAuth } from "../provider/useAuth";

type Props = { children: JSX.Element };

const IsSeller = ({ children }: Props) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/agency/login" replace />;
  }

  if (user && !["agency-seller"].includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default IsSeller;
