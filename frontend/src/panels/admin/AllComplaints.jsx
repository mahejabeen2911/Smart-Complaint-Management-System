/**
 * AllComplaints.jsx - Admin view of all complaints with filters.
 * Admin can filter by status, category, priority, or a single complaint date.
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllComplaints } from "../../api.js";
import { StatusBadge, PriorityBadge, CategoryBadge } from "../../components/Badges.jsx";
import { formatComplaintDateTime } from "../../utils/dateTime.js";

export default function AllComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const emptyFilters = { status: "", category: "", priority: "", date: "" };
  const [filters,    setFilters]    = useState(emptyFilters);

  const fetchComplaints = (f = filters) => {
    setLoading(true);
    getAllComplaints(f)
      .then((res) => setComplaints(res.data.complaints))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchComplaints(); }, []);

  const handleFilter = (e) => {
    const updated = { ...filters, [e.target.name]: e.target.value };
    setFilters(updated);
    fetchComplaints(updated);
  };

  return (
    <div>
      <h1 className="page-title">📋 All Complaints</h1>

      {/* Filter Bar */}
      <div className="card mb-4" style={{ marginBottom: 16 }}>
        <div className="flex gap-2" style={{ flexWrap: "wrap", gap: 12 }}>
          <select className="form-control" name="status" value={filters.status}
            onChange={handleFilter} style={{ width: 160 }}>
            <option value="">All Statuses</option>
            {["Pending","Assigned","In Progress","Resolved"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <select className="form-control" name="category" value={filters.category}
            onChange={handleFilter} style={{ width: 180 }}>
            <option value="">All Categories</option>
            {["Electrical","Plumbing","Wi-Fi/Internet","Furniture","Cleaning","Other"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <select className="form-control" name="priority" value={filters.priority}
            onChange={handleFilter} style={{ width: 160 }}>
            <option value="">All Priorities</option>
            {["Routine","Needs Attention","Urgent"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>

          <label className="text-sm">
            Complaint date
            <input
              className="form-control"
              type="date"
              name="date"
              value={filters.date}
              onChange={(e) => {
                const updated = { ...filters, date: e.target.value };
                setFilters(updated);
                fetchComplaints(updated);
              }}
              aria-label="Complaint date"
            />
          </label>

          <button className="btn btn-outline" onClick={() => {
            setFilters(emptyFilters);
            fetchComplaints(emptyFilters);
          }}>Clear</button>
        </div>
      </div>

      {loading ? <div>Loading...</div> : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Student</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Staff</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td style={{ maxWidth: 180 }}>{c.title}</td>
                    <td className="text-sm">{c.student_name}</td>
                    <td><CategoryBadge category={c.category} /></td>
                    <td><PriorityBadge priority={c.priority} /></td>
                    <td className="text-sm">{c.location}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td className="text-sm">{c.staff_name || "—"}</td>
                    <td className="text-sm text-muted">{formatComplaintDateTime(c.created_at)}</td>
                    <td>
                      <Link to={`/admin/complaints/${c.id}`} className="btn btn-outline btn-sm">
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
                {complaints.length === 0 && (
                  <tr><td colSpan={10} style={{ textAlign: "center", padding: 24 }}>No complaints found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
