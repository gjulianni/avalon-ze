import React from "react";
import { useAuth } from "./AuthContext";

interface AuthenticatedRouteProps {
  children: React.ReactElement;
}

const AuthenticatedRoute: React.FC<AuthenticatedRouteProps> = ({ children }) => {
    const { user, loading, loginUrl } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <div className="p-20 text-center glow-text animate-pulse font-mono uppercase tracking-[0.5em] text-red-600">
          Sincronizando...
        </div>
      </div>
    );
  }

  if (!user) {
    window.location.replace(loginUrl);
    return null;
  }

  return children;
};

export default AuthenticatedRoute;