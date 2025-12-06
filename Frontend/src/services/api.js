import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("evote_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Suppress 403 errors from being logged to console
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Silently handle 403 Forbidden errors - they're expected for unauthorized access
    if (error.response?.status === 403) {
      // Return a rejected promise but don't log it
      return Promise.reject(error);
    }
    // Log other errors normally
    return Promise.reject(error);
  }
);

export default apiClient;
export { API_BASE_URL };

