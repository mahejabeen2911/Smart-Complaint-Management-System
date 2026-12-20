"""
routes/staff_routes.py - Staff panel endpoints.
Staff can: view assigned complaints, accept, update to In Progress, add resolution, mark Resolved.
"""

import os
from datetime import date
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from models.complaint import Complaint
from database import db
from routes.auth_routes import token_required
from time_utils import ist_day_utc_bounds

staff_bp = Blueprint("staff", __name__)

ALLOWED = {"png", "jpg", "jpeg", "gif", "webp"}


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED


def staff_required(f):
    from functools import wraps
    @wraps(f)
    @token_required
    def decorated(current_user, *args, **kwargs):
        if current_user.role != "staff":
            return jsonify({"error": "Staff access required."}), 403
        return f(current_user, *args, **kwargs)
    return decorated


# ── View Assigned Complaints ────────────────────────────────────────────────────

@staff_bp.route("/complaints", methods=["GET"])
@staff_required
def assigned_complaints(current_user):
    """Returns complaints assigned to this staff member, optionally filtered by date."""
    query = Complaint.query.filter_by(assigned_to=current_user.id)
    complaint_date = request.args.get("date")
    try:
        selected_date = date.fromisoformat(complaint_date) if complaint_date else None
    except ValueError:
        return jsonify({"error": "Date must be in YYYY-MM-DD format."}), 400

    if selected_date:
        start_utc, end_utc = ist_day_utc_bounds(selected_date)
        query = query.filter(
            Complaint.created_at >= start_utc,
            Complaint.created_at < end_utc,
        )

    complaints = query.order_by(Complaint.created_at.desc()).all()
    return jsonify(complaints=[c.to_dict() for c in complaints])


# ── Accept Complaint ────────────────────────────────────────────────────────────

@staff_bp.route("/complaints/<int:complaint_id>/accept", methods=["POST"])
@staff_required
def accept_complaint(current_user, complaint_id):
    """
    Staff acknowledges the complaint.
    Status: Assigned → In Progress
    """
    complaint = Complaint.query.get_or_404(complaint_id)
    if complaint.assigned_to != current_user.id:
        return jsonify({"error": "This complaint is not assigned to you."}), 403
    complaint.status = "In Progress"
    db.session.commit()
    return jsonify({"message": "Complaint accepted. Status: In Progress.", "complaint": complaint.to_dict()})


# ── Add Resolution ──────────────────────────────────────────────────────────────

@staff_bp.route("/complaints/<int:complaint_id>/resolve", methods=["POST"])
@staff_required
def resolve_complaint(current_user, complaint_id):
    """
    Staff adds resolution notes and optionally uploads proof photo.
    Status: In Progress → Resolved
    """
    complaint = Complaint.query.get_or_404(complaint_id)
    if complaint.assigned_to != current_user.id:
        return jsonify({"error": "This complaint is not assigned to you."}), 403

    resolution = request.form.get("resolution", "").strip()
    if not resolution:
        return jsonify({"error": "Resolution details are required."}), 400

    # Save proof photo if uploaded
    proof_photo = None
    if "proof_photo" in request.files:
        photo = request.files["proof_photo"]
        if photo and allowed_file(photo.filename):
            filename   = secure_filename(photo.filename)
            upload_dir = current_app.config["UPLOAD_FOLDER"]
            os.makedirs(upload_dir, exist_ok=True)
            photo.save(os.path.join(upload_dir, filename))
            proof_photo = f"/uploads/{filename}"

    complaint.resolution  = resolution
    complaint.proof_photo = proof_photo
    complaint.status      = "Resolved"
    db.session.commit()
    return jsonify({"message": "Complaint marked as Resolved.", "complaint": complaint.to_dict()})
