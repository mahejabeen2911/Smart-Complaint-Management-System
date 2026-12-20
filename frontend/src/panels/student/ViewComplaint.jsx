/**
 * ViewComplaint.jsx - Student views a single complaint's full details.
 * If status is "Resolved", student can give a star rating and feedback.
 */

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getComplaint, giveFeedback } from "../../api.js";
import { StatusBadge, PriorityBadge, CategoryBadge } from "../../components/Badges.jsx";
import { formatComplaintDateTime } from "../../utils/dateTime.js";

function StarRating({ value, onChange }) {
  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`star ${n <= value ? "active" : ""}`}
          onClick={() => onChange(n)}
        >★</span>
      ))}
    </div>
  );
}

export default function ViewComplaint() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [rating,    setRating]    = useState(0);
  const [feedback,  setFeedback]  = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done,      setDone]      = useState(false);
  const [error,     setError]     = useState("");

  useEffect(() => {
    getComplaint(id)
      .then((res) => setComplaint(res.data.complaint))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const submitFeedback = async () => {
    if (!rating) { setError("Please select a star rating."); return; }
    setSubmitting(true); setError("");
    try {
      await giveFeedback(id, { rating, feedback });
      setDone(true);
      setTimeout(() => navigate("/student"), 2000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !complaint) return <div className="page-title">Loading...</div>;

  const c = complaint;

  return (
    <div>
      <button className="btn btn-outline btn-sm mb-4" onClick={() => navigate("/student")} style={{ marginBottom: 16 }}>
        ← Back
      </button>
      <h1 className="page-title">Complaint #{c.id}</h1>

      <div className="grid-2">
        {/* Details Card */}
        <div className="card">
          <div className="card-title">📝 Complaint Details</div>
          <table style={{ width: "100%", fontSize: 14 }}>
            <tbody>
              <tr><td style={{ padding: "6px 0", color: "#64748b", width: 120 }}>Title</td><td><strong>{c.title}</strong></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Location</td><td>{c.location}</td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Category</td><td><CategoryBadge category={c.category} /></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Priority</td><td><PriorityBadge priority={c.priority} /></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Status</td><td><StatusBadge status={c.status} /></td></tr>
              <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Raised On</td><td>{formatComplaintDateTime(c.created_at)}</td></tr>
              {c.staff_name && <tr><td style={{ padding: "6px 0", color: "#64748b" }}>Assigned To</td><td>{c.staff_name}</td></tr>}
            </tbody>
          </table>
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Description</div>
            <p style={{ fontSize: 14 }}>{c.description}</p>
          </div>
          {c.photo_url && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Attached Photo</div>
              <img src={c.photo_url} alt="complaint" style={{ maxWidth: "100%", borderRadius: 6 }} />
            </div>
          )}
        </div>

        <div>
          {/* Resolution Card */}
          {c.resolution && (
            <div className="card mb-4" style={{ marginBottom: 16 }}>
              <div className="card-title">✅ Resolution</div>
              <p style={{ fontSize: 14 }}>{c.resolution}</p>
              {c.proof_photo && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Proof Photo</div>
                  <img src={c.proof_photo} alt="proof" style={{ maxWidth: "100%", borderRadius: 6 }} />
                </div>
              )}
            </div>
          )}

          {/* Feedback Form */}
          {c.status === "Resolved" && !c.rating && !done && (
            <div className="card">
              <div className="card-title">⭐ Give Feedback</div>
              {error && <div className="alert alert-danger">{error}</div>}
              {done && <div className="alert alert-success">Feedback submitted! Thank you.</div>}
              <div className="form-group">
                <label>Rate the Resolution</label>
                <StarRating value={rating} onChange={setRating} />
              </div>
              <div className="form-group">
                <label>Feedback (Optional)</label>
                <textarea className="form-control" value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={3} placeholder="Share your experience..." />
              </div>
              <button className="btn btn-primary" onClick={submitFeedback} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Feedback"}
              </button>
            </div>
          )}

          {/* Show existing rating */}
          {c.rating && (
            <div className="card">
              <div className="card-title">⭐ Your Feedback</div>
              <div className="star-rating" style={{ marginBottom: 8 }}>
                {[1,2,3,4,5].map((n) => (
                  <span key={n} className={`star ${n <= c.rating ? "active" : ""}`}>★</span>
                ))}
              </div>
              {c.feedback && <p style={{ fontSize: 14, color: "#64748b" }}>{c.feedback}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
