/**
 * ComplaintDetail.jsx - Admin manages a single complaint.
 * Can: assign staff, change status, override category/priority.
 */

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getComplaint, getStaffList, assignComplaint, changeStatus, updateComplaint } from "../../api.js";
import { StatusBadge, PriorityBadge, CategoryBadge } from "../../components/Badges.jsx";
import { formatComplaintDateTime } from "../../utils/dateTime.js";

const CATEGORY_WORK = {
  Electrical: "fans, lights, and wiring",
  Plumbing: "taps, pipes, and water supply",
  "Wi-Fi/Internet": "Wi-Fi and network issues",
  Furniture: "beds, chairs, and cupboards",
  Cleaning: "washrooms and common areas",
  Other: "the work that best matches the issue",
};

const CATEGORY_DEPARTMENTS = {
  Electrical: ["electrical"],
  Plumbing: ["plumbing"],
  "Wi-Fi/Internet": ["it", "wifi", "wi-fi", "network"],
  Furniture: ["furniture", "carpenter", "maintenance"],
  Cleaning: ["cleaning", "housekeeping"],
  Other: ["other"],
};

export default function ComplaintDetail() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [complaint,  setComplaint] = useState(null);
  const [staffList,  setStaffList] = useState([]);
  const [loading,    setLoading]   = useState(true);
  const [msg,        setMsg]       = useState("");
  const [msgType,    setMsgType]    = useState("success");
  const [error,      setError]      = useState("");

  // Form states
  const [selectedStaff,    setSelectedStaff]    = useState("");
  const [selectedStatus,   setSelectedStatus]   = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");

  useEffect(() => {
    Promise.all([getComplaint(id), getStaffList()])
      .then(([cRes, sRes]) => {
        const complaintData = cRes.data.complaint;
        setComplaint(complaintData);
        setStaffList(sRes.data.staff);
        setSelectedStaff(complaintData.assigned_to || "");
        const assignedStaff = sRes.data.staff.find(
          (staffMember) => String(staffMember.id) === String(complaintData.assigned_to)
        );
        setSelectedStatus(complaintData.status);
        setSelectedCategory(complaintData.category);
        setSelectedPriority(complaintData.priority);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const action = async (fn, data, successMsg) => {
    setMsg(""); setError("");
    try {
      const res = await fn(id, data);
      const updatedComplaint = res.data.complaint;
      setComplaint(updatedComplaint);
      if (data?.staff_id) {
        setSelectedStaff(String(data.staff_id));
      }
      if (updatedComplaint.assigned_to) setSelectedStaff(String(updatedComplaint.assigned_to));
      setSelectedStatus(updatedComplaint.status);
      setSelectedCategory(updatedComplaint.category);
      setSelectedPriority(updatedComplaint.priority);
      setMsg(res.data.message || successMsg);
      setMsgType("success");
    } catch (err) {
      setError(err.response?.data?.error || "Action failed.");
    }
  };

  if (loading || !complaint) return <div className="page-title">Loading...</div>;
  const c = complaint;

  return (
    <div>
      <button className="btn btn-outline btn-sm" onClick={() => navigate("/admin/complaints")}
        style={{ marginBottom: 16 }}>
        ← Back to All Complaints
      </button>
      <h1 className="page-title">Complaint #{c.id} — {c.title}</h1>

      {msg   && <div className={`alert alert-${msgType}`}>{msg}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="grid-2">
        {/* Info Card */}
        <div className="card">
          <div className="card-title">📝 Complaint Info</div>
          <table style={{ width: "100%", fontSize: 14 }}>
            <tbody>
              <tr><td style={{ padding: "6px 0", color: "#64748b", width: 130 }}>Student</td><td>{c.student_name}</td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Location</td><td>{c.location}</td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Category</td><td><CategoryBadge category={c.category} /></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Priority</td><td><PriorityBadge priority={c.priority} /></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Status</td><td><StatusBadge status={c.status} /></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Assigned To</td><td>{c.staff_name || "Not assigned"}</td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Raised On</td><td>{formatComplaintDateTime(c.created_at)}</td></tr>
            </tbody>
          </table>
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Description</div>
            <p style={{ fontSize: 14 }}>{c.description}</p>
          </div>
          {c.resolution && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Resolution</div>
              <p style={{ fontSize: 14 }}>{c.resolution}</p>
            </div>
          )}
          {c.rating && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Student Rating</div>
              <p style={{ fontSize: 14 }}>{"★".repeat(c.rating)}{"☆".repeat(5 - c.rating)} — {c.feedback}</p>
            </div>
          )}
        </div>

        {/* Admin Actions */}
        <div>
          {/* Assign Staff */}
          <div className="card mb-4" style={{ marginBottom: 16 }}>
            <div className="card-title">👷 Assign Staff</div>
            <p className="alert alert-info" style={{ marginBottom: 12 }}>
              <strong>{c.category}:</strong> {CATEGORY_WORK[c.category] || CATEGORY_WORK.Other}.
              Choose a staff member below; suggested matches are marked.
            </p>
            <div className="form-group">
              <label>Select a staff member</label>
              {staffList.length === 0 ? (
                <p className="text-sm text-muted">No staff members available.</p>
              ) : (
                <div style={{ display: "grid", gap: 8 }}>
                  {staffList.map((staffMember) => {
                    const department = staffMember.department || "Work type not specified";
                    const matchTerms = CATEGORY_DEPARTMENTS[c.category] || [];
                    const isSuggested = matchTerms.some((term) =>
                      department.toLowerCase().includes(term)
                    );

                    return (
                      <label
                        key={staffMember.id}
                        className="form-control"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          cursor: "pointer",
                          borderColor: String(selectedStaff) === String(staffMember.id)
                            ? "var(--accent-border-hover)"
                            : undefined,
                        }}
                      >
                        <input
                          type="radio"
                          name="assignedStaff"
                          value={staffMember.id}
                          checked={String(selectedStaff) === String(staffMember.id)}
                          onChange={(e) => {
                            setSelectedStaff(e.target.value);
                          }}
                        />
                        <span style={{ flex: 1 }}>
                          <strong>{staffMember.name}</strong>
                          <span className="text-sm text-muted"> · {department}</span>
                        </span>
                        {isSuggested && <span className="badge badge-assigned">Suggested</span>}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
            <button className="btn btn-primary" disabled={!selectedStaff}
              onClick={() => action(assignComplaint, {
                staff_id: selectedStaff,
              }, "Staff assigned successfully!")}>
              Assign
            </button>
          </div>

          {/* Change Status */}
          <div className="card mb-4" style={{ marginBottom: 16 }}>
            <div className="card-title">🔄 Change Status</div>
            <div className="form-group">
              <select className="form-control" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
                {["Pending","Assigned","In Progress","Resolved"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-warning"
              onClick={() => action(changeStatus, { status: selectedStatus }, "Status updated!")}>
              Update Status
            </button>
          </div>

          {/* Override AI Category/Priority */}
          <div className="card">
            <div className="card-title">🤖 Override AI Suggestion</div>
            <div className="form-group">
              <label>Category</label>
              <select className="form-control" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                {["Electrical","Plumbing","Wi-Fi/Internet","Furniture","Cleaning","Other"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select className="form-control" value={selectedPriority} onChange={(e) => setSelectedPriority(e.target.value)}>
                {["Routine","Needs Attention","Urgent"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-outline"
              onClick={() => action(updateComplaint, { category: selectedCategory, priority: selectedPriority }, "Updated!")}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
