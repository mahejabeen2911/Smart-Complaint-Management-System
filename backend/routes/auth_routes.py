"""
routes/auth_routes.py - Login and registration endpoints.
All three roles (student, admin, staff) use the same login endpoint.
We return a JWT token that the frontend stores and sends with every request.
"""

from flask import Blueprint, request, jsonify
import jwt
import datetime
from functools import wraps
from models.user import User
from database import db
from config import Config

auth_bp = Blueprint("auth", __name__)

# ── JWT Helper ──────────────────────────────────────────────────────────────────

def create_token(user_id: int, role: str) -> str:
    """Create a JWT token valid for 24 hours."""
    payload = {
        "user_id":  user_id,
        "role":     role,
        "exp":      datetime.datetime.utcnow() + datetime.timedelta(hours=24),
    }
    return jwt.encode(payload, Config.SECRET_KEY, algorithm="HS256")


def token_required(f):
    """
    Decorator: protects an endpoint so only logged-in users can access it.
    The frontend must send the token in the Authorization header like:
        Authorization: Bearer <token>
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
        if not token:
            return jsonify({"error": "Token missing. Please login."}), 401
        try:
            data = jwt.decode(token, Config.SECRET_KEY, algorithms=["HS256"])
            current_user = User.query.get(data["user_id"])
            if not current_user:
                return jsonify({"error": "User not found."}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Session expired. Please login again."}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token."}), 401
        return f(current_user, *args, **kwargs)
    return decorated


def role_required(*roles):
    """Decorator: restricts endpoint to specific roles."""
    def decorator(f):
        @wraps(f)
        @token_required
        def decorated(current_user, *args, **kwargs):
            if current_user.role not in roles:
                return jsonify({"error": f"Access denied. Required role: {roles}"}), 403
            return f(current_user, *args, **kwargs)
        return decorated
    return decorator


# ── Routes ──────────────────────────────────────────────────────────────────────

@auth_bp.route("/register", methods=["POST"])
def register():
    """Register a new user. Used for demo setup."""
    data = request.get_json(silent=True) or {}
    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required."}), 400
    if not all(data.get(field) for field in ("name", "email", "password", "role")):
        return jsonify({"error": "Name, email, password, and role are required."}), 400
    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "Email already registered."}), 400

    user = User(
        name       = data["name"],
        email      = data["email"],
        role       = data["role"],
        department = data.get("department", ""),
    )
    user.set_password(data["password"])
    db.session.add(user)
    db.session.commit()
    return jsonify({"message": "User registered.", "user": user.to_dict()}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    """Login endpoint for all roles."""
    data = request.get_json(silent=True) or {}
    staff_id = data.get("staff_id")
    if staff_id is not None:
        try:
            user = User.query.filter_by(id=int(staff_id), role="staff").first()
        except (TypeError, ValueError):
            user = None
    else:
        email = data.get("email", "").strip().lower()
        user = User.query.filter_by(email=email).first() if email else None

    password = data.get("password", "")
    if not user or not isinstance(password, str) or not user.check_password(password):
        return jsonify({"error": "Invalid email or password."}), 401

    token = create_token(user.id, user.role)
    return jsonify({
        "message": "Login successful.",
        "token":   token,
        "user":    user.to_dict(),
    })


@auth_bp.route("/staff", methods=["GET"])
def staff_directory():
    """Return names and departments for the staff login picker."""
    staff = User.query.filter_by(role="staff").order_by(User.name).all()
    return jsonify(staff=[
        {
            "id": member.id,
            "name": member.name,
            "email": member.email,
            "department": member.department,
        }
        for member in staff
    ])


@auth_bp.route("/me", methods=["GET"])
@token_required
def me(current_user):
    """Returns the currently logged-in user's info."""
    return jsonify(user=current_user.to_dict())
