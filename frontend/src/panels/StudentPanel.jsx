/**
 * StudentPanel.jsx - The entire student section.
 * Uses React Router nested routes to switch between pages.
 *
 * Pages:
 *  /student/          → Complaint list (My Complaints)
 *  /student/raise     → Raise a new complaint
 *  /student/view/:id  → View single complaint + give feedback
 */

import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import MyComplaints from "./student/MyComplaints.jsx";
import RaiseComplaint from "./student/RaiseComplaint.jsx";
import ViewComplaint from "./student/ViewComplaint.jsx";

const LINKS = [
  { path: "/student",       label: "My Complaints", icon: "📋" },
  { path: "/student/raise", label: "Raise Complaint", icon: "➕" },
];

export default function StudentPanel() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div className="layout">
      <Sidebar
        title="Smart HostelCare"
        subtitle="Hostel Resident Portal"
        links={LINKS}
        user={user}
      />
      <main className="main-content">
        <Routes>
          <Route index         element={<MyComplaints />} />
          <Route path="raise"  element={<RaiseComplaint />} />
          <Route path="view/:id" element={<ViewComplaint />} />
          <Route path="*"      element={<Navigate to="/student" replace />} />
        </Routes>
      </main>
    </div>
  );
}
