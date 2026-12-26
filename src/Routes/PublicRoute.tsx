import { type JSX } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../provider/useAuth";
import LoadingSpinner from "../Component/LoadingSpinner";

type Props = { children: JSX.Element };

export const PublicRoute = ({ children }: Props) => {
  const { user, loading } = useAuth();
  if (loading || user === undefined) {
    return <LoadingSpinner />;
  }
  
  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
};
