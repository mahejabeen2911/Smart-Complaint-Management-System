/**
 * AdminDashboard.jsx - Main admin dashboard with stats and charts.
 *
 * Uses Recharts library for:
 * - BarChart: complaints by category and by location
 * - PieChart: complaints by priority
 */

import React, { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { getDashboard } from "../../api.js";

// Colors for pie chart slices
const PIE_COLORS = ["#22c55e", "#eab308", "#f97316", "#dc2626"];

function StatCard({ label, value, color }) {
  return (
    <div className="stat-card">
      <div className="stat-value" style={{ color }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-title">Loading dashboard...</div>;
  if (!data)   return <div className="alert alert-danger">Failed to load dashboard.</div>;

  return (
    <div>
      <h1 className="page-title">📊 Admin Dashboard</h1>

      {/* Stat Cards */}
      <div className="stat-grid">
        <StatCard label="Total"       value={data.total}       color="#1e293b" />
        <StatCard label="Pending"     value={data.pending}     color="#ca8a04" />
        <StatCard label="Assigned"    value={data.assigned}    color="#2563eb" />
        <StatCard label="In Progress" value={data.in_progress} color="#0891b2" />
        <StatCard label="Resolved"    value={data.resolved}    color="#16a34a" />
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Category Bar Chart */}
        <div className="card">
          <div className="card-title">Complaints by Category</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.by_category} margin={{ top: 5, right: 10, bottom: 20, left: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Pie Chart */}
        <div className="card">
          <div className="card-title">Complaints by Priority</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data.by_priority}
                dataKey="count"
                nameKey="name"
                cx="50%" cy="50%"
                outerRadius={80}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {data.by_priority.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Location Bar Chart */}
      {data.by_location.length > 0 && (
        <div className="card">
          <div className="card-title">Complaints by Location (Top 10)</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.by_location} margin={{ top: 5, right: 10, bottom: 40, left: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
