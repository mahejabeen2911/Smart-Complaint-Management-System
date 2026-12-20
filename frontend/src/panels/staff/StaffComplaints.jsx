/**
 * StaffComplaints.jsx - Staff sees all complaints assigned to them.
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { myAssignedComplaints } from "../../api.js";
import { StatusBadge, PriorityBadge, CategoryBadge } from "../../components/Badges.jsx";
import { formatComplaintDateTime } from "../../utils/dateTime.js";

export default function StaffComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [date,       setDate]       = useState("");

  const fetchComplaints = (selectedDate = date) => {
    setLoading(true);
    myAssignedComplaints(selectedDate ? { date: selectedDate } : {})
      .then((res) => setComplaints(res.data.complaints))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchComplaints(""); }, []);

  if (loading) return <div className="page-title">Loading...</div>;

  // Group by status for quick summary
  const pending    = complaints.filter((c) => c.status === "Assigned").length;
  const inProgress = complaints.filter((c) => c.status === "In Progress").length;
  const resolved   = complaints.filter((c) => c.status === "Resolved").length;

  return (
    <div>
      <h1 className="page-title">🔧 My Assigned Complaints</h1>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="flex gap-2" style={{ alignItems: "end", flexWrap: "wrap", gap: 12 }}>
          <label className="text-sm">
            Complaint date
            <input
              className="form-control"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                fetchComplaints(e.target.value);
              }}
              aria-label="Complaint date"
            />
          </label>
          <button className="btn btn-outline" onClick={() => {
            setDate("");
            fetchComplaints("");
          }}>
            Clear
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card"><div className="stat-value">{complaints.length}</div><div className="stat-label">Total Assigned</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: "#2563eb" }}>{pending}</div><div className="stat-label">Waiting to Accept</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: "#0891b2" }}>{inProgress}</div><div className="stat-label">In Progress</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: "#16a34a" }}>{resolved}</div><div className="stat-label">Resolved</div></div>
      </div>

      {complaints.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 40 }}>
          <p>{date ? "No complaints found for this date." : "No complaints assigned to you yet."}</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Student</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td style={{ maxWidth: 180 }}>{c.title}</td>
                    <td><CategoryBadge category={c.category} /></td>
                    <td><PriorityBadge priority={c.priority} /></td>
                    <td className="text-sm">{c.location}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td className="text-sm">{c.student_name}</td>
                    <td className="text-sm text-muted">{formatComplaintDateTime(c.created_at)}</td>
                    <td>
                      <Link to={`/staff/${c.id}`} className="btn btn-primary btn-sm">
                        Work
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
