import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = useCallback(async () => {
    try {
      const { data } = await api.get('/wishlist');
      setWishlist(data.wishlist || []);
    } catch {
      setWishlist([]);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('scribbiles_token');
    if (!token) {
      setUser(null);
      setWishlist([]);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      await loadWishlist();
      return data.user;
    } catch {
      localStorage.removeItem('scribbiles_token');
      setUser(null);
      setWishlist([]);
      return null;
    } finally {
      setLoading(false);
    }
  }, [loadWishlist]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('scribbiles_token', data.token);
    setUser(data.user);
    await loadWishlist();
    return data.user;
  };

  const adminLogin = async (email, password) => {
    const { data } = await api.post('/auth/admin-login', { email, password });
    localStorage.setItem('scribbiles_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('scribbiles_token', data.token);
    setUser(data.user);
    setWishlist([]);
    return data.user;
  };

  const googleLogin = async (credential) => {
    const { data } = await api.post('/auth/google', { credential });
    localStorage.setItem('scribbiles_token', data.token);
    setUser(data.user);
    await loadWishlist();
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('scribbiles_token');
    setUser(null);
    setWishlist([]);
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      return { requiresAuth: true };
    }
    const { data } = await api.post('/wishlist/toggle', { productId });
    setWishlist(data.wishlist || []);
    return { added: data.added, requiresAuth: false };
  };

  const isInWishlist = (productId) =>
    wishlist.some((item) => (item._id || item) === productId);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        wishlist,
        loading,
        login,
        adminLogin,
        register,
        googleLogin,
        logout,
        refreshUser,
        toggleWishlist,
        isInWishlist,
        loadWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
