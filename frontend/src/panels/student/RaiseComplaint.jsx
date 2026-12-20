/**
 * RaiseComplaint.jsx - Form to submit a new complaint.
 *
 * KEY FEATURES:
 * 1. As user types title+description, it calls the AI analyze endpoint
 *    and shows LIVE category/priority suggestion.
 * 2. After submission, if similar complaints are found, they are shown.
 * 3. Optional photo upload.
 */

import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { raiseComplaint, analyzeComplaint } from "../../api.js";
import { CategoryBadge, PriorityBadge } from "../../components/Badges.jsx";

export default function RaiseComplaint() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ title: "", description: "", location: "" });
  const [photo, setPhoto]     = useState(null);
  const [aiResult, setAi]     = useState(null);
  const [similars, setSimilars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState("");
  const aiTimer               = useRef(null);

  // Called when title or description changes
  // We wait 600ms after the user stops typing before calling AI (debounce)
  const handleTextChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };
    setForm(updated);

    clearTimeout(aiTimer.current);
    if (updated.title.length > 5 || updated.description.length > 10) {
      aiTimer.current = setTimeout(async () => {
        try {
          const res = await analyzeComplaint({ title: updated.title, description: updated.description });
          setAi(res.data);
        } catch (_) {}
      }, 600);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(""); setSimilars([]);

    // We use FormData because we might have a file (photo)
    const fd = new FormData();
    fd.append("title",       form.title);
    fd.append("description", form.description);
    fd.append("location",    form.location);
    if (photo) fd.append("photo", photo);

    try {
      const res = await raiseComplaint(fd);
      setSimilars(res.data.similar_complaints || []);
      setSuccess(true);
      setTimeout(() => navigate("/student"), 3000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit complaint.");
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div>
      <h1 className="page-title">Raise Complaint</h1>
      <div className="alert alert-success">
        ✅ Complaint submitted successfully! Redirecting to your complaints...
      </div>
      {similars.length > 0 && (
        <div className="card mt-4">
          <div className="card-title">⚠️ Similar Complaints Found</div>
          <p className="text-sm text-muted mb-4">
            Your complaint may be similar to these existing complaints:
          </p>
          {similars.map((s) => (
            <div key={s.id} style={{ padding: "10px", background: "#fffbeb", borderRadius: 6, marginBottom: 8 }}>
              <strong>{s.title}</strong> — {s.location}
              <span style={{ marginLeft: 8, fontSize: 12, color: "#92400e" }}>
                {Math.round(s.similarity * 100)}% similar
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <h1 className="page-title">➕ Raise a New Complaint</h1>

      {/* AI Suggestion Box — shown as soon as AI responds */}
      {aiResult && (
        <div className="alert alert-info mb-4">
          <strong>🤖 AI Suggestion:</strong>&nbsp;
          Category: <CategoryBadge category={aiResult.category} />&nbsp;
          Priority: <PriorityBadge priority={aiResult.priority} />
          <div className="text-sm mt-4" style={{ marginTop: 6 }}>
            This is automatically detected. Admin may adjust if needed.
          </div>
        </div>
      )}

      <div className="card">
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Complaint Title *</label>
            <input className="form-control" name="title" value={form.title}
              onChange={handleTextChange} required
              placeholder="e.g. Fan not working in Room 204" />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea className="form-control" name="description" value={form.description}
              onChange={handleTextChange} required rows={4}
              placeholder="Describe the problem in detail..." />
          </div>

          <div className="form-group">
            <label>Location *</label>
            <input className="form-control" name="location" value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })} required
              placeholder="e.g. Hostel A - Room 204, Hostel B - Common Bathroom" />
          </div>

          <div className="form-group">
            <label>Attach Photo (Optional)</label>
            <input type="file" className="form-control" accept="image/*"
              onChange={(e) => setPhoto(e.target.files[0])} />
            <div className="text-sm text-muted mt-4" style={{ marginTop: 4 }}>Max size: 5MB</div>
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? <><span className="spinner" /> Submitting...</> : "Submit Complaint"}
          </button>
        </form>
      </div>
    </div>
  );
}
