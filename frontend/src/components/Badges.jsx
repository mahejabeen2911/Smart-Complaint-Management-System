/**
 * Badges.jsx - Small colored tags showing status, priority, category.
 * These are purely visual — they just pick a CSS class based on the value.
 */

import React from "react";

export function StatusBadge({ status }) {
  const map = {
    "Pending":     "badge-pending",
    "Assigned":    "badge-assigned",
    "In Progress": "badge-progress",
    "Resolved":    "badge-resolved",
  };
  return <span className={`badge ${map[status] || "badge-pending"}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  const map = {
    "Routine":          "badge-routine",
    "Needs Attention":  "badge-needs-attention",
    "Urgent":           "badge-urgent",
  };
  return <span className={`badge ${map[priority] || "badge-needs-attention"}`}>{priority}</span>;
}

export function CategoryBadge({ category }) {
  const map = {
    "Electrical":   "badge-electrical",
    "Plumbing":     "badge-plumbing",
    "Wi-Fi/Internet": "badge-wifi",
    "Furniture":    "badge-furniture",
    "Cleaning":     "badge-cleaning",
    "Other":        "badge-other",
  };
  return <span className={`badge ${map[category] || "badge-other"}`}>{category}</span>;
}
