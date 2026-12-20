/**
 * StaffComplaintDetail.jsx - Staff works on a specific complaint.
 * Steps they can take:
 *   1. Accept complaint (Assigned → In Progress)
 *   2. Add resolution + upload proof photo (In Progress → Resolved)
 */

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getComplaint, acceptComplaint, resolveComplaint } from "../../api.js";
import { StatusBadge, PriorityBadge, CategoryBadge } from "../../components/Badges.jsx";
import { formatComplaintDateTime } from "../../utils/dateTime.js";

export default function StaffComplaintDetail() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [complaint,  setComplaint] = useState(null);
  const [loading,    setLoading]   = useState(true);
  const [resolution, setResolution] = useState("");
  const [proofPhoto, setProofPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg,        setMsg]        = useState("");
  const [error,      setError]      = useState("");

  useEffect(() => {
    getComplaint(id)
      .then((res) => setComplaint(res.data.complaint))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleAccept = async () => {
    setSubmitting(true); setMsg(""); setError("");
    try {
      const res = await acceptComplaint(id);
      setComplaint(res.data.complaint);
      setMsg("✅ Complaint accepted. Status changed to In Progress.");
    } catch (err) {
      setError(err.response?.data?.error || "Failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async (e) => {
    e.preventDefault();
    if (!resolution.trim()) { setError("Please add resolution details."); return; }
    setSubmitting(true); setMsg(""); setError("");

    const fd = new FormData();
    fd.append("resolution", resolution);
    if (proofPhoto) fd.append("proof_photo", proofPhoto);

    try {
      const res = await resolveComplaint(id, fd);
      setComplaint(res.data.complaint);
      setMsg("✅ Complaint marked as Resolved!");
      setTimeout(() => navigate("/staff"), 2500);
    } catch (err) {
      setError(err.response?.data?.error || "Failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !complaint) return <div className="page-title">Loading...</div>;
  const c = complaint;

  return (
    <div>
      <button className="btn btn-outline btn-sm" onClick={() => navigate("/staff")}
        style={{ marginBottom: 16 }}>
        ← Back
      </button>
      <h1 className="page-title">Complaint #{c.id}</h1>

      {msg   && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="grid-2">
        {/* Complaint Info */}
        <div className="card">
          <div className="card-title">📝 Complaint Details</div>
          <table style={{ width: "100%", fontSize: 14 }}>
            <tbody>
              <tr><td style={{ padding: "6px 0", color: "#64748b", width: 120 }}>Title</td><td><strong>{c.title}</strong></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Location</td><td>{c.location}</td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Category</td><td><CategoryBadge category={c.category} /></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Priority</td><td><PriorityBadge priority={c.priority} /></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Status</td><td><StatusBadge status={c.status} /></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Student</td><td>{c.student_name}</td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Raised On</td><td>{formatComplaintDateTime(c.created_at)}</td></tr>
            </tbody>
          </table>
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Description</div>
            <p style={{ fontSize: 14 }}>{c.description}</p>
          </div>
          {c.photo_url && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Student Photo</div>
              <img src={c.photo_url} alt="complaint" style={{ maxWidth: "100%", borderRadius: 6 }} />
            </div>
          )}
        </div>

        {/* Action Card */}
        <div className="card">
          <div className="card-title">⚡ Take Action</div>

          {/* STEP 1: Accept */}
          {c.status === "Assigned" && (
            <div>
              <p className="text-sm text-muted" style={{ marginBottom: 12 }}>
                Click "Accept" to acknowledge you have received this complaint and will start working on it.
              </p>
              <button className="btn btn-primary" onClick={handleAccept} disabled={submitting}>
                {submitting ? "..." : "✅ Accept Complaint"}
              </button>
            </div>
          )}

          {/* STEP 2: Resolve */}
          {c.status === "In Progress" && (
            <form onSubmit={handleResolve}>
              <p className="text-sm text-muted" style={{ marginBottom: 12 }}>
                Add details about how you fixed the problem, then mark as Resolved.
              </p>
              <div className="form-group">
                <label>Resolution Details *</label>
                <textarea className="form-control" rows={4} value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  placeholder="Describe what you did to fix the problem..." />
              </div>
              <div className="form-group">
                <label>Proof Photo (Optional)</label>
                <input type="file" className="form-control" accept="image/*"
                  onChange={(e) => setProofPhoto(e.target.files[0])} />
              </div>
              <button className="btn btn-success" type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "✅ Mark as Resolved"}
              </button>
            </form>
          )}

          {/* Already Resolved */}
          {c.status === "Resolved" && (
            <div>
              <div className="alert alert-success">
                This complaint has been resolved.
              </div>
              {c.resolution && (
                <div>
                  <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Your Resolution</div>
                  <p style={{ fontSize: 14 }}>{c.resolution}</p>
                </div>
              )}
              {c.rating && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Student Feedback</div>
                  <p style={{ fontSize: 14 }}>{"★".repeat(c.rating)}{"☆".repeat(5 - c.rating)}</p>
                  {c.feedback && <p style={{ fontSize: 13, color: "#64748b" }}>{c.feedback}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
