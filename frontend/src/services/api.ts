import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_URL = __DEV__ 
  ? 'http://localhost:8000/api/v1' 
  : 'https://api.letzparty.com/api/v1';

export const WS_URL = __DEV__
  ? 'ws://localhost:8000/ws'
  : 'wss://api.letzparty.com/ws';

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await AsyncStorage.removeItem('auth_token');
      // Navigate to login
    }
    return Promise.reject(error);
  }
);

export const api = {
  // Auth
  auth: {
    register: (data: { phone: string; username: string; password: string }) =>
      apiClient.post('/auth/register', data),
    login: (data: { phone: string; password: string }) =>
      apiClient.post('/auth/login', data),
    verifyPhone: (data: { phone: string; otp: string }) =>
      apiClient.post('/auth/verify', data),
  },

  // Parties
  parties: {
    create: (data: any) => apiClient.post('/parties/create', data),
    get: (id: string) => apiClient.get(`/parties/${id}`),
    getByCode: (code: string) => apiClient.get(`/parties/code/${code}`),
    list: (statusFilter?: string) => 
      apiClient.get('/parties/', { params: { status_filter: statusFilter } }),
    getHistory: (limit: number = 50, offset: number = 0) =>
      apiClient.get('/parties/history', { params: { limit, offset } }),
    getInvites: () => apiClient.get('/parties/invites/received'),
    join: (id: string, displayName: string) =>
      apiClient.post(`/parties/${id}/join`, { display_name: displayName }),
    activate: (id: string) => apiClient.post(`/parties/${id}/activate`),
    start: (id: string) => apiClient.post(`/parties/${id}/start`),
    end: (id: string) => apiClient.post(`/parties/${id}/end`),
    update: (id: string, data: any) => apiClient.patch(`/parties/${id}`, data),
    delete: (id: string) => apiClient.delete(`/parties/${id}`),
    uploadCover: async (file: any) => {
      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        type: file.type || 'image/jpeg',
        name: file.name || 'cover.jpg',
      } as any);
      
      return apiClient.post('/parties/upload-cover', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    },
  },

  // Users
  users: {
    get: (id: string) => apiClient.get(`/users/${id}`),
    update: (id: string, data: any) => apiClient.put(`/users/${id}`, data),
    search: (query: string, limit: number = 10) =>
      apiClient.get('/users/search/users', { params: { q: query, limit } }),
    uploadProfileImage: async (file: any) => {
      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        type: file.type || 'image/jpeg',
        name: file.name || 'profile.jpg',
      } as any);
      
      return apiClient.post('/users/upload-profile-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    },
  },

  // Messages
  messages: {
    get: (partyId: string, limit: number = 100, offset: number = 0) =>
      apiClient.get(`/parties/${partyId}/messages`, { params: { limit, offset } }),
    send: (partyId: string, content: string, mediaUrl?: string) =>
      apiClient.post(`/parties/${partyId}/messages`, { content, media_url: mediaUrl }),
    addReaction: (partyId: string, messageId: string, emoji: string) =>
      apiClient.post(`/parties/${partyId}/messages/${messageId}/react`, null, { params: { emoji } }),
  },

  // Wishes
  wishes: {
    get: (partyId: string, limit: number = 100) =>
      apiClient.get(`/parties/${partyId}/wishes`, { params: { limit } }),
    send: (partyId: string, message: string, emoji?: string) =>
      apiClient.post(`/parties/${partyId}/wishes`, { message, emoji }),
  },

  // Notifications
  notifications: {
    list: (unreadOnly?: boolean, limit: number = 50, offset: number = 0) =>
      apiClient.get('/notifications', { params: { unread_only: unreadOnly, limit, offset } }),
    markRead: (notificationIds: string[]) =>
      apiClient.post('/notifications/mark-read', { notification_ids: notificationIds }),
    markAllRead: () =>
      apiClient.post('/notifications/mark-all-read'),
    delete: (notificationId: string) =>
      apiClient.delete(`/notifications/${notificationId}`),
    getUnreadCount: () =>
      apiClient.get('/notifications/unread-count'),
  },

  // Memories
  memories: {
    list: (mediaType?: string, expiringSoon?: boolean, callId?: string) =>
      apiClient.get('/memories', { params: { media_type: mediaType, expiring_soon: expiringSoon, call_id: callId } }),
    getByParty: () =>
      apiClient.get('/memories/by-party'),
    getStats: () =>
      apiClient.get('/memories/stats'),
    get: (memoryId: string) =>
      apiClient.get(`/memories/${memoryId}`),
    upload: (data: { media_url: string; media_type: string; title?: string; duration?: number; call_id?: string }) =>
      apiClient.post('/memories/upload', data),
    delete: (memoryId: string) =>
      apiClient.delete(`/memories/${memoryId}`),
  },

  // Payments
  payments: {
    createIntent: (amount: number, description?: string) =>
      apiClient.post('/payments/create-intent', { amount, description }),
    confirm: (paymentId: string) =>
      apiClient.post(`/payments/${paymentId}/confirm`),
  },
};

// WebSocket helper
export class PartyWebSocket {
  private ws: WebSocket | null = null;
  private partyId: string;
  private callbacks: Map<string, Function[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  constructor(partyId: string) {
    this.partyId = partyId;
  }

  connect() {
    try {
      this.ws = new WebSocket(`${WS_URL}/party/${this.partyId}`);
      
      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const callbacks = this.callbacks.get(data.type) || [];
          callbacks.forEach(cb => cb(data));
        } catch (error) {
          console.error('WebSocket message parse error:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      this.ws.onclose = () => {
        console.log('WebSocket closed');
        // Attempt reconnect
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          setTimeout(() => {
            this.reconnectAttempts++;
            this.connect();
          }, 2000 * this.reconnectAttempts);
        }
      };
    } catch (error) {
      console.error('WebSocket connection error:', error);
    }
  }

  on(eventType: string, callback: Function) {
    if (!this.callbacks.has(eventType)) {
      this.callbacks.set(eventType, []);
    }
    this.callbacks.get(eventType)!.push(callback);
  }

  send(data: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn('WebSocket not open, message not sent');
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.callbacks.clear();
  }
}

// Helper to store auth token
export const setAuthToken = async (token: string) => {
  try {
    await AsyncStorage.setItem('auth_token', token);
  } catch (error) {
    console.error('Error storing auth token:', error);
  }
};

// Helper to get auth token
export const getAuthToken = async () => {
  try {
    return await AsyncStorage.getItem('auth_token');
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

// Helper to clear auth
export const clearAuth = async () => {
  try {
    await AsyncStorage.removeItem('auth_token');
  } catch (error) {
    console.error('Error clearing auth:', error);
  }
};
