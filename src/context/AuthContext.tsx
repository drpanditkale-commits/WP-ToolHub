import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan?: string;
  created_at?: string;
}

export interface UserSettings {
  default_cloud: 'local' | 'google_drive' | 'dropbox' | 'onedrive';
  auto_clear: number;
  notify_on_complete: number;
  image_quality: string;
  wp_api_key?: string;
}

export interface UserActivity {
  id: string;
  user_id: string;
  tool_id: string;
  tool_name: string;
  category: string;
  files_count: number;
  file_names: string;
  status: string;
  storage_destination: string;
  details?: string;
  timestamp: string;
}

interface AuthContextType {
  user: User | null;
  settings: UserSettings | null;
  activities: UserActivity[];
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  register: (name: string, email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User> & Partial<UserSettings>) => Promise<boolean>;
  logActivity: (params: {
    toolId: string;
    toolName: string;
    category?: string;
    filesCount?: number;
    fileNames?: string;
    storageDestination?: string;
    details?: string;
  }) => Promise<void>;
  refreshActivities: () => Promise<void>;
  clearActivities: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize demo user or load saved session
  useEffect(() => {
    async function initUser() {
      try {
        const storedUserId = localStorage.getItem('wptoolhub_user_id') || 'user_demo_101';
        const res = await fetch(`/api/auth/me?userId=${encodeURIComponent(storedUserId)}`);
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          setSettings(data.settings);
          fetchActivities(data.user.id);
        }
      } catch (err) {
        console.error('Failed to load user:', err);
      } finally {
        setIsLoading(false);
      }
    }
    initUser();
  }, []);

  const fetchActivities = async (userId: string) => {
    try {
      const res = await fetch(`/api/user/activities?userId=${encodeURIComponent(userId)}`);
      if (res.ok) {
        const data = await res.json();
        setActivities(data.activities || []);
      }
    } catch (err) {
      console.error('Failed to load activities:', err);
    }
  };

  const login = async (email: string, password: string = 'demo1234'): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setSettings(data.settings);
        localStorage.setItem('wptoolhub_user_id', data.user.id);
        fetchActivities(data.user.id);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Login error:', err);
      return false;
    }
  };

  const register = async (name: string, email: string, password: string = 'password123'): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setSettings(data.settings);
        localStorage.setItem('wptoolhub_user_id', data.user.id);
        fetchActivities(data.user.id);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Registration error:', err);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('wptoolhub_user_id');
    // Set to guest or re-load demo
    setUser(null);
    setSettings(null);
    setActivities([]);
  };

  const updateProfile = async (data: Partial<User> & Partial<UserSettings>): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          name: data.name,
          avatar: data.avatar,
          default_cloud: data.default_cloud,
          auto_clear: data.auto_clear,
          notify_on_complete: data.notify_on_complete,
          image_quality: data.image_quality
        })
      });
      if (res.ok) {
        const result = await res.json();
        setUser(result.user);
        setSettings(result.settings);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Profile update error:', err);
      return false;
    }
  };

  const logActivity = async (params: {
    toolId: string;
    toolName: string;
    category?: string;
    filesCount?: number;
    fileNames?: string;
    storageDestination?: string;
    details?: string;
  }) => {
    const targetUserId = user?.id || 'user_demo_101';
    try {
      await fetch('/api/user/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: targetUserId,
          toolId: params.toolId,
          toolName: params.toolName,
          category: params.category || 'General',
          filesCount: params.filesCount || 1,
          fileNames: params.fileNames || 'Output result',
          status: 'Completed',
          storageDestination: params.storageDestination || (settings?.default_cloud === 'google_drive' ? 'Google Drive' : settings?.default_cloud === 'dropbox' ? 'Dropbox' : settings?.default_cloud === 'onedrive' ? 'OneDrive' : 'Local Download'),
          details: params.details || ''
        })
      });
      fetchActivities(targetUserId);
    } catch (err) {
      console.error('Failed to log activity:', err);
    }
  };

  const refreshActivities = async () => {
    if (user) {
      await fetchActivities(user.id);
    }
  };

  const clearActivities = async () => {
    if (!user) return;
    try {
      await fetch('/api/user/activities', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      setActivities([]);
    } catch (err) {
      console.error('Failed to clear activities:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        settings,
        activities,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        logActivity,
        refreshActivities,
        clearActivities
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
