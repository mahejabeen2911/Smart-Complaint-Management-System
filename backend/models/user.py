"""
models/user.py - The User table.
One table stores all users: students, admins, and staff.
The 'role' column tells us what type of user they are.
"""

from database import db
from datetime import datetime
import bcrypt

class User(db.Model):
    __tablename__ = "users"

    id         = db.Column(db.Integer, primary_key=True)
    name       = db.Column(db.String(100), nullable=False)
    email      = db.Column(db.String(150), unique=True, nullable=False)
    password   = db.Column(db.String(255), nullable=False)  # stored as bcrypt hash
    role       = db.Column(db.Enum("student", "admin", "staff"), nullable=False)
    department = db.Column(db.String(100))     # e.g. "Hostel A", "IT Dept"
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    complaints_raised  = db.relationship("Complaint", back_populates="student",
                                         foreign_keys="Complaint.student_id")
    complaints_assigned = db.relationship("Complaint", back_populates="staff",
                                          foreign_keys="Complaint.assigned_to")

    def set_password(self, raw_password: str):
        """Hash the password before storing."""
        self.password = bcrypt.hashpw(raw_password.encode(), bcrypt.gensalt()).decode()

    def check_password(self, raw_password: str) -> bool:
        """Verify a login attempt."""
        return bcrypt.checkpw(raw_password.encode(), self.password.encode())

    def to_dict(self):
        return {
            "id":         self.id,
            "name":       self.name,
            "email":      self.email,
            "role":       self.role,
            "department": self.department,
        }
