import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  steamid: string;
  name: string;
  avatar: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
  loginUrl: string;
  isAdmin: boolean;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const getAuthHeaders = (): HeadersInit => {
  const sid = sessionStorage.getItem('sid');
  return sid ? { 'Authorization': `Bearer ${sid}` } : {};
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

   const checkAuth = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/user`, {
        credentials: 'include',
        headers: getAuthHeaders(),
        cache: 'no-store',
      });
      const data = await response.json();

      if (data.loggedIn) {
        setUser(data.user);
        setIsAdmin(data.isAdmin || false);
      } else {
        setUser(null);
        setIsAdmin(false);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  if (window.location.pathname === '/auth/callback') {
    setLoading(false);
    return;
  }
  checkAuth();
}, []);

  const logout = async () => {
    try {
      await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: getAuthHeaders(),
      });
      setUser(null);
      sessionStorage.removeItem('sid');
      setIsAdmin(false);
    } catch (error) {
      console.error(error);
    }
  };

  const loginUrl = `${import.meta.env.VITE_BACKEND_URL}/api/auth/steam`;

  return (
    <AuthContext.Provider value={{ user, loading, logout, loginUrl,refetchUser: checkAuth, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('AuthError');
  }
  return context;
};