import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from '@/types';

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const mockUser: User = {
  id: 'member-1',
  name: '张小明',
  avatar: 'https://picsum.photos/id/1027/200/200',
  phone: '138****8888',
  role: 'member',
  memberProfile: {
    membershipType: '年卡会员',
    membershipExpireDate: '2025-07-20',
    remainingLessons: 3,
    totalLessons: 20
  }
};

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setUser(mockUser);
      setLoading(false);
      console.log('[UserStore] User loaded:', mockUser.name);
    };
    loadUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
