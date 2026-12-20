"""
routes/admin_routes.py - Admin panel endpoints.
Admin can: view all complaints, assign to staff, change status, view dashboard stats.
"""

from flask import Blueprint, request, jsonify
from datetime import date
from models.complaint import Complaint
from models.user import User
from database import db
from routes.auth_routes import token_required
from time_utils import ist_day_utc_bounds
from sqlalchemy import func

admin_bp = Blueprint("admin", __name__)


def admin_required(f):
    """Quick helper to ensure only admins can call this endpoint."""
    from functools import wraps
    @wraps(f)
    @token_required
    def decorated(current_user, *args, **kwargs):
        if current_user.role != "admin":
            return jsonify({"error": "Admin access required."}), 403
        return f(current_user, *args, **kwargs)
    return decorated


# ── Dashboard Stats ─────────────────────────────────────────────────────────────

@admin_bp.route("/dashboard", methods=["GET"])
@admin_required
def dashboard(current_user):
    """
    Returns all numbers needed for the admin dashboard:
    - Total, Pending, Assigned, In Progress, Resolved
    - Category-wise count (for bar chart)
    - Location-wise count (for bar chart)
    - Priority-wise count (for pie chart)
    """
    # Status counts
    status_counts = db.session.query(
        Complaint.status, func.count(Complaint.id)
    ).group_by(Complaint.status).all()
    status_map = {s: c for s, c in status_counts}

    # Category counts
    category_counts = db.session.query(
        Complaint.category, func.count(Complaint.id)
    ).group_by(Complaint.category).all()

    # Location counts (top 10)
    location_counts = db.session.query(
        Complaint.location, func.count(Complaint.id)
    ).group_by(Complaint.location)\
     .order_by(func.count(Complaint.id).desc())\
     .limit(10).all()

    # Priority counts
    priority_counts = db.session.query(
        Complaint.priority, func.count(Complaint.id)
    ).group_by(Complaint.priority).all()

    total = Complaint.query.count()

    return jsonify({
        "total":      total,
        "pending":    status_map.get("Pending",     0),
        "assigned":   status_map.get("Assigned",    0),
        "in_progress": status_map.get("In Progress", 0),
        "resolved":   status_map.get("Resolved",    0),
        "by_category": [{"name": k, "count": v} for k, v in category_counts],
        "by_location": [{"name": k, "count": v} for k, v in location_counts],
        "by_priority": [{"name": k, "count": v} for k, v in priority_counts],
    })


# ── View All Complaints ─────────────────────────────────────────────────────────

@admin_bp.route("/complaints", methods=["GET"])
@admin_required
def all_complaints(current_user):
    """Returns all complaints with optional filters."""
    status   = request.args.get("status")
    category = request.args.get("category")
    priority = request.args.get("priority")
    complaint_date = request.args.get("date")

    query = Complaint.query
    if status:   query = query.filter_by(status=status)
    if category: query = query.filter_by(category=category)
    if priority: query = query.filter_by(priority=priority)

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


# ── Assign Staff ────────────────────────────────────────────────────────────────

@admin_bp.route("/complaints/<int:complaint_id>/assign", methods=["POST"])
@admin_required
def assign_complaint(current_user, complaint_id):
    """
    Admin assigns a complaint to a maintenance staff member.
    Status changes from Pending → Assigned.
    """
    complaint = Complaint.query.get_or_404(complaint_id)
    data      = request.get_json(silent=True) or {}
    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required."}), 400
    staff_id  = data.get("staff_id")

    staff = User.query.filter_by(id=staff_id, role="staff").first()
    if not staff:
        return jsonify({"error": "Staff member not found."}), 404

    complaint.assigned_to = staff_id
    complaint.status      = "Assigned"
    db.session.commit()

    return jsonify({
        "message": f"Assigned to {staff.name}.",
        "complaint": complaint.to_dict(),
    })


# ── Change Status ───────────────────────────────────────────────────────────────

@admin_bp.route("/complaints/<int:complaint_id>/status", methods=["POST"])
@admin_required
def change_status(current_user, complaint_id):
    """Admin can manually change complaint status."""
    complaint = Complaint.query.get_or_404(complaint_id)
    data   = request.get_json()
    status = data.get("status")
    allowed_statuses = ["Pending", "Assigned", "In Progress", "Resolved"]
    if status not in allowed_statuses:
        return jsonify({"error": "Invalid status."}), 400
    complaint.status = status
    db.session.commit()
    return jsonify({"message": "Status updated.", "complaint": complaint.to_dict()})


# ── Update Category / Priority ──────────────────────────────────────────────────

@admin_bp.route("/complaints/<int:complaint_id>/update", methods=["POST"])
@admin_required
def update_complaint(current_user, complaint_id):
    """Admin can override AI-suggested category and priority."""
    complaint = Complaint.query.get_or_404(complaint_id)
    data = request.get_json(silent=True) or {}
    allowed_categories = ["Electrical", "Plumbing", "Wi-Fi/Internet", "Furniture", "Cleaning", "Other"]
    allowed_priorities = ["Routine", "Needs Attention", "Urgent"]
    if "category" in data:
        if data["category"] not in allowed_categories:
            return jsonify({"error": "Invalid category."}), 400
        complaint.category = data["category"]
    if "priority" in data:
        if data["priority"] not in allowed_priorities:
            return jsonify({"error": "Invalid priority."}), 400
        complaint.priority = data["priority"]
    db.session.commit()
    return jsonify({"message": "Updated.", "complaint": complaint.to_dict()})


# ── Get All Staff Members ───────────────────────────────────────────────────────

@admin_bp.route("/staff", methods=["GET"])
@admin_required
def get_staff(current_user):
    """Returns list of all staff members for the assignment dropdown."""
    staff_list = User.query.filter_by(role="staff").all()
    return jsonify(staff=[s.to_dict() for s in staff_list])
