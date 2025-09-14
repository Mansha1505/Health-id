// src/lib/api.js   (create this small helper)
export const API_BASE = import.meta.env.PROD
  ? ""                              // production: same origin => use relative paths
  : (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000");
