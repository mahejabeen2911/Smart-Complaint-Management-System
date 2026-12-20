/**
 * api.js - Central place for all HTTP calls to our Flask backend.
 *
 * We use axios. The token (received after login) is stored in localStorage
 * and automatically added to every request via an interceptor.
 *
 * WHY AN INTERCEPTOR?
 * Without it, you'd have to manually add the Authorization header to every
 * single axios call. The interceptor does it automatically for you.
 */

import axios from "axios";

const api = axios.create({
  baseURL: "/api",          // Vite proxies this to http://localhost:5000/api
  withCredentials: true,
});

// Automatically attach the JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If 401 comes back, the token is expired — force logout
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const login    = (data)       => api.post("/auth/login", data);
export const register = (data)       => api.post("/auth/register", data);
export const getMe    = ()           => api.get("/auth/me");
export const getLoginStaff = ()      => api.get("/auth/staff");

// ── Complaints (Student) ──────────────────────────────────────────────────────
export const raiseComplaint    = (formData)    => api.post("/complaints/",              formData);
export const myComplaints      = ()            => api.get("/complaints/my");
export const analyzeComplaint  = (data)        => api.post("/complaints/analyze",       data);
export const giveFeedback      = (id, data)    => api.post(`/complaints/${id}/feedback`, data);
export const getComplaint      = (id)          => api.get(`/complaints/${id}`);

// ── Admin ─────────────────────────────────────────────────────────────────────
export const getDashboard      = ()            => api.get("/admin/dashboard");
export const getAllComplaints   = (params)      => api.get("/admin/complaints",          { params });
export const assignComplaint   = (id, data)    => api.post(`/admin/complaints/${id}/assign`, data);
export const changeStatus      = (id, data)    => api.post(`/admin/complaints/${id}/status`, data);
export const updateComplaint   = (id, data)    => api.post(`/admin/complaints/${id}/update`, data);
export const getStaffList      = ()            => api.get("/admin/staff");

// ── Staff ─────────────────────────────────────────────────────────────────────
export const myAssignedComplaints = (params)    => api.get("/staff/complaints", { params });
export const acceptComplaint      = (id)       => api.post(`/staff/complaints/${id}/accept`);
export const resolveComplaint     = (id, data) => api.post(`/staff/complaints/${id}/resolve`, data);

export default api;
