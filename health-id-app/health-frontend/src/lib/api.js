// src/lib/api.js
// Small centralized API helper for the frontend.
// Exports:
//   - API_BASE: string base URL to use in fetch calls
//   - axios helpers (optional) for convenience

import axios from "axios";

export const API_BASE = import.meta.env.PROD
  ? "" // in production the API is same origin and we use relative paths like /api/...
  : (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000");

// Axios instance (baseURL points to /api so you can call e.g. api.get('/healthids'))
export const api = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: { "Content-Type": "application/json" },
  // timeout: 10000, // optional
});

// Convenience wrappers (you can use these or call `fetch`/`api` directly)
export const createHealthId = (data) => api.post("/healthids", data);
export const getHealthIds = () => api.get("/healthids");
export const getHealthIdById = (id) => api.get(`/healthids/${id}`);
export const updateHealthId = (id, data) => api.put(`/healthids/${id}`, data);
export const deleteHealthId = (id) => api.delete(`/healthids/${id}`);
