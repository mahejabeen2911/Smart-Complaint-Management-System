/**
 * MyComplaints.jsx - Student's complaint list page.
 * Shows all complaints raised by the logged-in student with their status.
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { myComplaints } from "../../api.js";
import { StatusBadge, PriorityBadge, CategoryBadge } from "../../components/Badges.jsx";
import { formatComplaintDateTime } from "../../utils/dateTime.js";

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    myComplaints()
      .then((res) => setComplaints(res.data.complaints))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-title">Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="page-title" style={{ marginBottom: 0 }}>📋 My Complaints</h1>
        <Link to="/student/raise" className="btn btn-primary">➕ Raise New</Link>
      </div>

      {complaints.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 40 }}>
          <p style={{ fontSize: 16, marginBottom: 12 }}>No complaints raised yet.</p>
          <Link to="/student/raise" className="btn btn-primary">Raise Your First Complaint</Link>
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
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c, index) => (
                  <tr key={c.id}>
                    <td>{complaints.length - index}</td>
                    <td style={{ maxWidth: 200 }}>{c.title}</td>
                    <td><CategoryBadge category={c.category} /></td>
                    <td><PriorityBadge priority={c.priority} /></td>
                    <td className="text-sm">{c.location}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td className="text-sm text-muted">{formatComplaintDateTime(c.created_at)}</td>
                    <td>
                      <Link to={`/student/view/${c.id}`} className="btn btn-outline btn-sm">
                        View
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
