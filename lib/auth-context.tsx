'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  avatar_url: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>({
    id: '1',
    email: 'admin@buildtrack.com',
    full_name: 'Admin User',
    role: 'admin',
    avatar_url: '',
  });
  const [loading] = useState(false);

  const signIn = async (email: string, _password: string) => {
    setUser({
      id: '1',
      email,
      full_name: 'Admin User',
      role: 'admin',
      avatar_url: '',
    });
    return { error: null };
  };

  const signUp = async (email: string, _password: string, fullName: string) => {
    setUser({
      id: '1',
      email,
      full_name: fullName,
      role: 'admin',
      avatar_url: '',
    });
    return { error: null };
  };

  const signOut = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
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
