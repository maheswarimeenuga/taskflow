import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

const AuthRoutes = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>; // prevent flicker

  if (!user) return <Navigate to="/login" replace />;

  return children;
};

export default AuthRoutes;
