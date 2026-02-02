import axios from "axios";

// 👇 CONNECTS TO LOCAL BACKEND ON PORT 8019
const baseURL = "http://localhost:1986/api"; // 👈 Update to port 1986

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
    // We keep this header ready for when you switch to Ngrok later
    "ngrok-skip-browser-warning": "true",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
