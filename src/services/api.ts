import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ===== AUTH ENDPOINTS =====

export const registerUser = async (email: string, password: string, name: string) => {
  const response = await api.post("/auth/register", { email, password, name });
  return response.data;
};

export const loginUser = async (email: string, password: string) => {
  const response = await api.post("/auth/login", { email, password });
  return response.data;
};

export const getMe = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

// ===== ADMIN ENDPOINTS =====

export const getStats = async () => {
  const response = await api.get("/admin/stats");
  return response.data;
};

export const getUsers = async () => {
  const response = await api.get("/admin/users");
  return response.data;
};

export const getConversations = async (userId: number) => {
  const response = await api.get(`/admin/conversations/${userId}`);
  return response.data;
};

export const getReminders = async () => {
  const response = await api.get("/admin/reminders");
  return response.data;
};

export default api;
