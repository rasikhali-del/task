import api from './api';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    _id: string;
    name: string;
    email: string;
    avatar: string;
  };
}

export const authService = {
  async login(data: LoginData): Promise<AuthResponse> {
    const res = await api.post('/auth/login', data);
    return res.data;
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    const res = await api.post('/auth/register', data);
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  async updateProfile(data: { name?: string; avatar?: string }) {
    const res = await api.put('/auth/me', data);
    return res.data;
  },

  async searchUsers(query: string) {
    const res = await api.get(`/auth/users/search?q=${encodeURIComponent(query)}`);
    return res.data;
  },

  async getAllUsers() {
    const res = await api.get('/auth/users');
    return res.data;
  },
};
