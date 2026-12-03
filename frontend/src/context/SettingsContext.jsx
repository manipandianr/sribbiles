import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [categories, setCategories] = useState([]);
  const [razorpayConfig, setRazorpayConfig] = useState({ configured: false, keyId: '' });
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/settings');
      setSettings(data.settings);
      setRazorpayConfig({
        configured: Boolean(data.razorpayConfigured),
        keyId: data.razorpayKeyId || import.meta.env.VITE_RAZORPAY_KEY_ID || '',
      });
    } catch {
      // Keep fallback defaults if offline
    }
  }, []);

  const refreshCategories = useCallback(async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data.categories || []);
    } catch {
      setCategories([]);
    }
  }, []);

  useEffect(() => {
    Promise.all([refreshSettings(), refreshCategories()]).finally(() => setLoading(false));
  }, [refreshSettings, refreshCategories]);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        categories,
        razorpayConfig,
        loading,
        refreshSettings,
        refreshCategories,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
