"""
models/complaint.py - The Complaint table.
This is the heart of the system. Every complaint raised by a student lives here.
"""

from database import db
from datetime import datetime
from time_utils import utc_isoformat

class Complaint(db.Model):
    __tablename__ = "complaints"

    id           = db.Column(db.Integer, primary_key=True)
    title        = db.Column(db.String(200), nullable=False)
    description  = db.Column(db.Text, nullable=False)
    location     = db.Column(db.String(200), nullable=False)
    photo_url    = db.Column(db.String(500))          # optional photo from student

    # AI-suggested fields (can be overridden by admin)
    category     = db.Column(
        db.Enum("Electrical", "Plumbing", "Wi-Fi/Internet",
                "Furniture", "Cleaning", "Other"),
        default="Other"
    )
    priority     = db.Column(
        db.Enum("Routine", "Needs Attention", "Urgent"),
        default="Needs Attention"
    )

    # Workflow status
    status       = db.Column(
        db.Enum("Pending", "Assigned", "In Progress", "Resolved"),
        default="Pending"
    )

    # Who raised it, who is working on it
    student_id   = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    assigned_to  = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)

    # Resolution details added by staff
    resolution   = db.Column(db.Text)
    proof_photo  = db.Column(db.String(500))          # optional proof from staff

    # Student feedback after resolution
    rating       = db.Column(db.Integer)              # 1 to 5
    feedback     = db.Column(db.Text)

    created_at   = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at   = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    student = db.relationship("User", back_populates="complaints_raised",
                              foreign_keys=[student_id])
    staff   = db.relationship("User", back_populates="complaints_assigned",
                              foreign_keys=[assigned_to])

    def to_dict(self):
        return {
            "id":           self.id,
            "title":        self.title,
            "description":  self.description,
            "location":     self.location,
            "photo_url":    self.photo_url,
            "category":     self.category,
            "priority":     self.priority,
            "status":       self.status,
            "student_id":   self.student_id,
            "student_name": self.student.name if self.student else None,
            "assigned_to":  self.assigned_to,
            "staff_name":   self.staff.name if self.staff else None,
            "resolution":   self.resolution,
            "proof_photo":  self.proof_photo,
            "rating":       self.rating,
            "feedback":     self.feedback,
            "created_at":   utc_isoformat(self.created_at) if self.created_at else None,
            "updated_at":   utc_isoformat(self.updated_at) if self.updated_at else None,
        }
