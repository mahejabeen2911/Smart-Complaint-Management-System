/**
 * AdminPanel.jsx - Admin section with routing.
 * Pages: Dashboard, All Complaints, Assign Staff
 */

import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import AdminDashboard from "./admin/AdminDashboard.jsx";
import AllComplaints from "./admin/AllComplaints.jsx";
import ComplaintDetail from "./admin/ComplaintDetail.jsx";

const LINKS = [
  { path: "/admin",            label: "Dashboard",      icon: "📊" },
  { path: "/admin/complaints", label: "All Complaints",  icon: "📋" },
];

export default function AdminPanel() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div className="layout">
      <Sidebar
        title="Smart HostelCare"
        subtitle="Hostel Admin Panel"
        links={LINKS}
        user={user}
      />
      <main className="main-content">
        <Routes>
          <Route index                      element={<AdminDashboard />} />
          <Route path="complaints"          element={<AllComplaints />} />
          <Route path="complaints/:id"      element={<ComplaintDetail />} />
          <Route path="*"                   element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}
