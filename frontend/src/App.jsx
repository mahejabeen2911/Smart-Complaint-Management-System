/**
 * App.jsx - Root component. Sets up routing.
 *
 * React Router is used to navigate between pages without full page reloads.
 * ProtectedRoute checks if the user is logged in before showing a page.
 */

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import StudentPanel from "./panels/StudentPanel.jsx";
import AdminPanel from "./panels/AdminPanel.jsx";
import StaffPanel from "./panels/StaffPanel.jsx";

// ── Protected Route ────────────────────────────────────────────────────────────
// If user is not logged in, redirect to /login.
// If logged in but wrong role, redirect to home.
function ProtectedRoute({ role, children }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

// Auto-redirect from "/" based on logged in user's role
function HomeRedirect() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "admin")   return <Navigate to="/admin"   replace />;
  if (user.role === "staff")   return <Navigate to="/staff"   replace />;
  if (user.role === "student") return <Navigate to="/student" replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"   element={<LoginPage />} />
        <Route path="/"        element={<HomeRedirect />} />
        <Route path="/student/*" element={
          <ProtectedRoute role="student"><StudentPanel /></ProtectedRoute>
        } />
        <Route path="/admin/*" element={
          <ProtectedRoute role="admin"><AdminPanel /></ProtectedRoute>
        } />
        <Route path="/staff/*" element={
          <ProtectedRoute role="staff"><StaffPanel /></ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
