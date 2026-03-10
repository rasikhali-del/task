import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authService } from '@/services/authService';
import { useSocket } from '@/contexts/SocketContext';
import { demoUsers, DEMO_TOKEN } from '@/lib/demo-data';

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  avatar: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  demoMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Check if an error is a network / connection error (backend unreachable) */
function isNetworkError(err: any): boolean {
  if (!err) return false;
  // axios network error – no response received at all
  if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') return true;
  // ECONNREFUSED, timeout, etc.
  if (!err.response && err.request) return true;
  return false;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const { socket } = useSocket();

  useEffect(() => {
    const token = localStorage.getItem('proboard_token');
    const savedUser = localStorage.getItem('proboard_user');
    const savedDemo = localStorage.getItem('proboard_demo') === 'true';

    if (token && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);

        if (savedDemo || token === DEMO_TOKEN) {
          // Was in demo mode last time – stay in demo mode, no need to verify
          setDemoMode(true);
        } else {
          // Verify token is still valid against real backend
          authService.getMe()
            .then(data => {
              setUser(data.user);
              localStorage.setItem('proboard_user', JSON.stringify(data.user));
            })
            .catch(() => {
              localStorage.removeItem('proboard_token');
              localStorage.removeItem('proboard_user');
              localStorage.removeItem('proboard_demo');
              setUser(null);
            });
        }
      } catch {
        localStorage.removeItem('proboard_token');
        localStorage.removeItem('proboard_user');
        localStorage.removeItem('proboard_demo');
      }
    }
    setLoading(false);
  }, []);

  // Join user's personal notification room
  useEffect(() => {
    if (socket && user && !demoMode) {
      socket.emit('join:user', user._id);
    }
  }, [socket, user, demoMode]);

  const login = async (email: string, password: string) => {
    try {
      const data = await authService.login({ email, password });
      localStorage.setItem('proboard_token', data.token);
      localStorage.setItem('proboard_user', JSON.stringify(data.user));
      localStorage.removeItem('proboard_demo');
      setDemoMode(false);
      setUser(data.user);
    } catch (err: any) {
      // If backend is unreachable, fall back to demo-mode login
      if (isNetworkError(err)) {
        const demoUser = demoUsers.find(
          u => u.email.toLowerCase() === email.toLowerCase()
        );
        if (demoUser) {
          localStorage.setItem('proboard_token', DEMO_TOKEN);
          localStorage.setItem('proboard_user', JSON.stringify(demoUser));
          localStorage.setItem('proboard_demo', 'true');
          setDemoMode(true);
          setUser(demoUser);
          return; // success in demo mode
        }
        // No matching demo user – still throw a friendly error
        throw new Error('Backend is offline. Use a demo account: alex@example.com / password123');
      }
      // Real backend error (wrong credentials, etc.) – rethrow
      throw err;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const data = await authService.register({ name, email, password });
      localStorage.setItem('proboard_token', data.token);
      localStorage.setItem('proboard_user', JSON.stringify(data.user));
      localStorage.removeItem('proboard_demo');
      setDemoMode(false);
      setUser(data.user);
    } catch (err: any) {
      if (isNetworkError(err)) {
        // In demo mode, create a "fake" registered user
        const newUser: AuthUser = {
          _id: 'u_' + Date.now(),
          name,
          email,
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&size=128`,
        };
        localStorage.setItem('proboard_token', DEMO_TOKEN);
        localStorage.setItem('proboard_user', JSON.stringify(newUser));
        localStorage.setItem('proboard_demo', 'true');
        setDemoMode(true);
        setUser(newUser);
        return;
      }
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('proboard_token');
    localStorage.removeItem('proboard_user');
    localStorage.removeItem('proboard_demo');
    setDemoMode(false);
    setUser(null);
  };

  const updateUser = (data: Partial<AuthUser>) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      localStorage.setItem('proboard_user', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        demoMode,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
