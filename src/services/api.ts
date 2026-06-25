import axios from "axios";

// Accessing API URL, defaulting to local /api path for unified serving
const API_URL = "/api";

export const api = axios.create({
  baseURL: API_URL,
});

// Interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
