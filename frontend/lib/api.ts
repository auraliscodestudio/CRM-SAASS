import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});

// Attach JWT from localStorage (only in browser)
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("crm_token");
    if (token) {
      config.headers = config.headers ?? {};
      (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// On 401, clear creds and notify listeners so the UI updates without a reload.
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (typeof window !== "undefined" && err?.response?.status === 401) {
      window.localStorage.removeItem("crm_token");
      window.localStorage.removeItem("crm_user");
      window.dispatchEvent(new Event("crm-auth-change"));
    }
    return Promise.reject(err);
  },
);
