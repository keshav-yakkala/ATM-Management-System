
import { createContext, useContext, useEffect, useState } from 'react';
import { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export type UserLocation = {
  latitude: number;
  longitude: number;
};

export type UserRole = 'admin' | 'user';

export interface CustomUser extends SupabaseUser {
  role: UserRole;
  name: string;
  location?: UserLocation;
}

interface AuthContextProps {
  user: CustomUser | null;
  session: Session | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loading: boolean;
  updateUserLocation: (latitude: number, longitude: number) => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const DEMO_ACCOUNTS = {
  admin: {
    email: 'admin@demo.com',
    password: 'demo123',
    role: 'admin' as UserRole,
    name: 'Demo Admin'
  },
  user: {
    email: 'user@demo.com',
    password: 'demo123',
    role: 'user' as UserRole,
    name: 'Demo User'
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<CustomUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const getDemoUserData = (email: string) => {
    if (email === DEMO_ACCOUNTS.admin.email) {
      return DEMO_ACCOUNTS.admin;
    } else if (email === DEMO_ACCOUNTS.user.email) {
      return DEMO_ACCOUNTS.user;
    }
    return null;
  };

  useEffect(() => {
    const loadSession = async () => {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        setSession(session);
        if (session?.user) {
          const demoData = getDemoUserData(session.user.email!);
          if (demoData) {
            setUser({
              ...session.user,
              role: demoData.role,
              name: demoData.name
            });
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      });

      if (session) {
        const demoData = getDemoUserData(session.user.email!);
        if (demoData) {
          setUser({
            ...session.user,
            role: demoData.role,
            name: demoData.name
          });
        }
      }
      setLoading(false);

      return () => {
        subscription.unsubscribe();
      };
    };

    loadSession();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) throw error;
      
      if (data.user) {
        const demoData = getDemoUserData(data.user.email!);
        if (demoData) {
          setUser({
            ...data.user,
            role: demoData.role,
            name: demoData.name
          });
        }
      }
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role: 'user',
          }
        }
      });
      
      if (error) throw error;

      if (data.user) {
        setUser({
          ...data.user,
          role: 'user',
          name
        });
      }
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateUserLocation = (latitude: number, longitude: number) => {
    if (user) {
      setUser({
        ...user,
        location: { latitude, longitude }
      });
    }
  };

  const value = {
    user,
    session,
    login,
    logout,
    register,
    loading,
    updateUserLocation
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
