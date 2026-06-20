import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

interface User {
  id: string;
  phone: string;
  username: string;
  email?: string;
  displayName?: string;
  profileImageUrl?: string;
  isVerified: boolean;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  initAuth: () => Promise<void>;
  login: (phone: string, password: string) => Promise<void>;
  register: (phone: string, password: string, username: string) => Promise<void>;
  verifyPhone: (phone: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  setError: (error: string | null) => void;
}

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  token: null,
  refreshToken: null,
  isLoading: false,
  error: null,

  initAuth: async () => {
    try {
      set({ isLoading: true });
      const [token, refreshToken, user] = await Promise.all([
        AsyncStorage.getItem('token'),
        AsyncStorage.getItem('refreshToken'),
        AsyncStorage.getItem('user'),
      ]);

      if (token && user) {
        set({
          token,
          refreshToken,
          user: JSON.parse(user),
          isAuthenticated: true,
        });
      }
    } catch (error) {
      console.error('Auth init error:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (phone: string, password: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        phone,
        password,
      });

      const { access_token, refresh_token, user } = response.data;

      await Promise.all([
        AsyncStorage.setItem('token', access_token),
        AsyncStorage.setItem('refreshToken', refresh_token),
        AsyncStorage.setItem('user', JSON.stringify(user)),
      ]);

      set({
        token: access_token,
        refreshToken: refresh_token,
        user,
        isAuthenticated: true,
      });
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || 'Login failed';
      set({ error: errorMsg });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (phone: string, password: string, username: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await axios.post(`${API_BASE_URL}/auth/register`, {
        phone,
        password,
        username,
      });

      const { access_token, refresh_token, user } = response.data;

      await Promise.all([
        AsyncStorage.setItem('token', access_token),
        AsyncStorage.setItem('refreshToken', refresh_token),
        AsyncStorage.setItem('user', JSON.stringify(user)),
      ]);

      set({
        token: access_token,
        refreshToken: refresh_token,
        user,
        isAuthenticated: true,
      });
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || 'Registration failed';
      set({ error: errorMsg });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  verifyPhone: async (phone: string, otp: string) => {
    try {
      set({ isLoading: true, error: null });
      await axios.post(`${API_BASE_URL}/auth/verify-phone`, { phone, otp });
      set({ isLoading: false });
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || 'Verification failed';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem('token'),
        AsyncStorage.removeItem('refreshToken'),
        AsyncStorage.removeItem('user'),
      ]);
      set({
        isAuthenticated: false,
        user: null,
        token: null,
        refreshToken: null,
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  updateProfile: async (data: Partial<User>) => {
    try {
      const { user } = get();
      if (!user) return;

      set({ isLoading: true });
      const response = await axios.put(`${API_BASE_URL}/users/${user.id}`, data, {
        headers: { Authorization: `Bearer ${get().token}` },
      });

      const updatedUser = response.data;
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      set({ user: updatedUser });
    } catch (error: any) {
      set({ error: error.response?.data?.detail || 'Update failed' });
    } finally {
      set({ isLoading: false });
    }
  },

  setError: (error: string | null) => set({ error }),
}));
