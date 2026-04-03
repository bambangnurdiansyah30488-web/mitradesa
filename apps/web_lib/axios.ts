import axios from "axios";
import { useAuthStore } from "@/hooks/useAuth";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000",
  timeout: 30000,
});

// Request interceptor — inject token + tenantId
api.interceptors.request.use((config) => {
  const { token, tenantId } = useAuthStore.getState();
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  if (tenantId) {
    config.headers["x-tenant-id"] = tenantId;
  }
  
  return config;
});

// Response interceptor — handle error global & 401
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;
    
    // Auto refresh token (dummy logic as per base spec) atau redirect ke login
    if (err.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { refreshTokenAction } = useAuthStore.getState();
        await refreshTokenAction();
        return api(originalRequest);
      } catch (refreshErr) {
        useAuthStore.getState().logout();
        return Promise.reject(refreshErr);
      }
    }
    
    // Extract error message from API Contract
    const message = err.response?.data?.message || "Terjadi kesalahan pada server";
    return Promise.reject({ ...err, message });
  }
);

export default api;
