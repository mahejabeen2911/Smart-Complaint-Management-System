/**
 * Sidebar.jsx - Reusable sidebar component used by all three panels.
 * Props:
 *   - links: array of { label, path, icon }
 *   - user: logged-in user object
 */

import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import AppearanceControls from "./AppearanceControls.jsx";

export default function Sidebar({ title, subtitle, links, user }) {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        {title}
        <span>{subtitle}</span>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) => isActive ? "active" : ""}
          >
            <span>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <AppearanceControls />
        <div className="text-sm" style={{ marginBottom: 8 }}>
          <strong>{user?.name}</strong>
          <div className="text-muted">{user?.email}</div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={logout} style={{ width: "100%", justifyContent: "center" }}>
          Logout
        </button>
      </div>
    </div>
  );
}
