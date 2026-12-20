"""
routes/complaint_routes.py - Complaint CRUD for students.
Students can: raise, view their own complaints, give feedback.
"""

import os
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from models.complaint import Complaint
from models.user import User
from database import db
from ai_engine import analyze_complaint, find_duplicates
from routes.auth_routes import token_required

complaint_bp = Blueprint("complaints", __name__)

ALLOWED = {"png", "jpg", "jpeg", "gif", "webp"}


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED


# ── Raise a New Complaint ───────────────────────────────────────────────────────

@complaint_bp.route("/", methods=["POST"])
@token_required
def raise_complaint(current_user):
    """
    Student raises a complaint.
    Steps:
    1. Read form data (title, description, location)
    2. Save optional photo
    3. Ask AI for category + priority
    4. Check for duplicate complaints
    5. Save complaint to DB
    """
    if current_user.role != "student":
        return jsonify({"error": "Only students can raise complaints."}), 403

    title       = request.form.get("title", "").strip()
    description = request.form.get("description", "").strip()
    location    = request.form.get("location", "").strip()

    if not title or not description or not location:
        return jsonify({"error": "Title, description, and location are required."}), 400

    # Save photo if uploaded
    photo_url = None
    if "photo" in request.files:
        photo = request.files["photo"]
        if photo and allowed_file(photo.filename):
            filename  = secure_filename(photo.filename)
            upload_dir = current_app.config["UPLOAD_FOLDER"]
            os.makedirs(upload_dir, exist_ok=True)
            photo.save(os.path.join(upload_dir, filename))
            photo_url = f"/uploads/{filename}"

    # AI Analysis
    ai_result = analyze_complaint(title, description)

    # Duplicate Detection — single query, reuse results for both similarity and details
    all_complaints = Complaint.query.with_entities(
        Complaint.id, Complaint.title, Complaint.description,
        Complaint.location, Complaint.status
    ).all()
    existing_texts = [f"{c.title} {c.description}" for c in all_complaints]
    new_text       = f"{title} {description}"
    duplicates_raw = find_duplicates(new_text, existing_texts)

    similar_complaints = []
    for dup in duplicates_raw[:3]:   # show top 3 similar
        c = all_complaints[dup["index"]]
        similar_complaints.append({
            "id":         c.id,
            "title":      c.title,
            "location":   c.location,
            "status":     c.status,
            "similarity": dup["similarity"],
        })

    # Save complaint to DB
    complaint = Complaint(
        title       = title,
        description = description,
        location    = location,
        photo_url   = photo_url,
        category    = ai_result["category"],
        priority    = ai_result["priority"],
        student_id  = current_user.id,
    )
    db.session.add(complaint)
    db.session.commit()

    return jsonify({
        "message":           "Complaint raised successfully.",
        "complaint":         complaint.to_dict(),
        "ai_suggestion":     ai_result,
        "similar_complaints": similar_complaints,
    }), 201


# ── Student: View Their Own Complaints ─────────────────────────────────────────

@complaint_bp.route("/my", methods=["GET"])
@token_required
def my_complaints(current_user):
    """Returns all complaints raised by the logged-in student."""
    complaints = Complaint.query.filter_by(student_id=current_user.id)\
                                .order_by(Complaint.created_at.desc()).all()
    return jsonify(complaints=[c.to_dict() for c in complaints])


# ── Student: Give Feedback ──────────────────────────────────────────────────────

@complaint_bp.route("/<int:complaint_id>/feedback", methods=["POST"])
@token_required
def give_feedback(current_user, complaint_id):
    """
    After complaint is Resolved, student can rate (1-5) and give feedback.
    The complaint remains Resolved after feedback.
    """
    complaint = Complaint.query.get_or_404(complaint_id)

    if complaint.student_id != current_user.id:
        return jsonify({"error": "Not your complaint."}), 403
    if complaint.status != "Resolved":
        return jsonify({"error": "You can only rate a Resolved complaint."}), 400

    data = request.get_json()
    rating = data.get("rating")
    if not rating or int(rating) not in range(1, 6):
        return jsonify({"error": "Rating must be between 1 and 5."}), 400

    complaint.rating   = int(rating)
    complaint.feedback = data.get("feedback", "")
    db.session.commit()

    return jsonify({"message": "Feedback submitted.", "complaint": complaint.to_dict()})


# ── AI Analyze (called before raising) ─────────────────────────────────────────

@complaint_bp.route("/analyze", methods=["POST"])
@token_required
def analyze(current_user):
    """
    Called by the frontend BEFORE the complaint is saved.
    Shows AI suggestion live as the student types.
    """
    data   = request.get_json()
    result = analyze_complaint(data.get("title", ""), data.get("description", ""))
    return jsonify(result)


# ── Get Single Complaint ────────────────────────────────────────────────────────

@complaint_bp.route("/<int:complaint_id>", methods=["GET"])
@token_required
def get_complaint(current_user, complaint_id):
    complaint = Complaint.query.get_or_404(complaint_id)
    # Students can only see their own; admin and staff can see all
    if current_user.role == "student" and complaint.student_id != current_user.id:
        return jsonify({"error": "Access denied."}), 403
    return jsonify(complaint=complaint.to_dict())
