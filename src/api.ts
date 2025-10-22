import axios from "axios";

// Use relative baseURL so Vite dev proxy (vite.config.ts) handles /api -> backend
export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});
