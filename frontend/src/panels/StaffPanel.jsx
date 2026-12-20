/**
 * StaffPanel.jsx - Staff section with routing.
 */

import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import StaffComplaints from "./staff/StaffComplaints.jsx";
import StaffComplaintDetail from "./staff/StaffComplaintDetail.jsx";

const LINKS = [
  { path: "/staff", label: "My Assignments", icon: "🔧" },
];

export default function StaffPanel() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div className="layout">
      <Sidebar
        title="Smart HostelCare"
        subtitle="Maintenance Staff Portal"
        links={LINKS}
        user={user}
      />
      <main className="main-content">
        <Routes>
          <Route index          element={<StaffComplaints />} />
          <Route path=":id"     element={<StaffComplaintDetail />} />
          <Route path="*"       element={<Navigate to="/staff" replace />} />
        </Routes>
      </main>
    </div>
  );
}
