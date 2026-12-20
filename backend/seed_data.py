"""
seed_data.py - Populate the database with sample users and complaints.
Run this ONCE after setting up the database:
    python seed_data.py

This gives you demo data so you can immediately show the project.
"""

from app import create_app
from database import db, ensure_schema
from models.user import User
from models.complaint import Complaint

app = create_app()

USERS = [
    # Admins
    dict(name="Hostel Administrator", email="admin@college.edu", password="admin123", role="admin", department="Hostel Administration"),

    # Staff
    dict(name="Ravi Kumar",    email="ravi@college.edu",   password="staff123",  role="staff",   department="Electrical"),
    dict(name="Suresh Mehta",  email="suresh@college.edu", password="staff123",  role="staff",   department="Plumbing"),
    dict(name="Ajay Singh",    email="ajay@college.edu",   password="staff123",  role="staff",   department="IT"),

    # Students
    dict(name="Rahul Sharma",  email="rahul@college.edu",  password="student123", role="student", department="CSE - 3rd Year"),
    dict(name="Priya Patel",   email="priya@college.edu",  password="student123", role="student", department="ECE - 2nd Year"),
    dict(name="Amit Verma",    email="amit@college.edu",   password="student123", role="student", department="ME  - 4th Year"),
    dict(name="Neha Gupta",    email="neha@college.edu",   password="student123", role="student", department="CSE - 1st Year"),
]

COMPLAINTS = [
    dict(
        title="Fan not working in Room 204",
        description="The ceiling fan in Hostel A Room 204 has stopped working since yesterday. It is very hot.",
        location="Hostel A - Room 204",
        category="Electrical", priority="Needs Attention", status="Resolved",
        student_email="rahul@college.edu", staff_email="ravi@college.edu",
        resolution="Fan motor replaced. Working fine now.",
        rating=4, feedback="Quick resolution, thank you!",
    ),
    dict(
        title="Water leakage in bathroom",
        description="There is continuous water leakage from the pipe under the washroom sink in Hostel B.",
        location="Hostel B - Common Bathroom",
        category="Plumbing", priority="Needs Attention", status="In Progress",
        student_email="priya@college.edu", staff_email="suresh@college.edu",
        resolution=None,
    ),
    dict(
        title="WiFi not working in Hostel C",
        description="Internet connection is completely down in Hostel C since this morning. Residents cannot access online study resources.",
        location="Hostel C - Block C",
        category="Wi-Fi/Internet", priority="Urgent", status="Assigned",
        student_email="amit@college.edu", staff_email="ajay@college.edu",
        resolution=None,
    ),
    dict(
        title="Broken chairs in hostel study room",
        description="Three chairs in the Hostel C common study room are broken and residents are having difficulty studying.",
        location="Hostel C - Common Study Room",
        category="Furniture", priority="Needs Attention", status="Pending",
        student_email="neha@college.edu", staff_email=None,
        resolution=None,
    ),
    dict(
        title="Dirty washroom in Hostel A",
        description="The washroom on the 2nd floor of Hostel A has not been cleaned for 3 days. It is very unhygienic.",
        location="Hostel A - 2nd Floor Washroom",
        category="Cleaning", priority="Needs Attention", status="Pending",
        student_email="rahul@college.edu", staff_email=None,
        resolution=None,
    ),
    dict(
        title="Power socket sparking in Lab",
        description="The power socket in the Hostel D corridor is sparking. It is dangerous and needs immediate maintenance.",
        location="Hostel D - 1st Floor Corridor",
        category="Electrical", priority="Urgent", status="Assigned",
        student_email="priya@college.edu", staff_email="ravi@college.edu",
        resolution=None,
    ),
    dict(
        title="Slow WiFi in hostel common area",
        description="The WiFi speed in the Hostel B common area is very slow. Residents are unable to connect reliably.",
        location="Hostel B - Common Area",
        category="Wi-Fi/Internet", priority="Needs Attention", status="Resolved",
        student_email="amit@college.edu", staff_email="ajay@college.edu",
        resolution="Router firmware updated and bandwidth increased.",
        rating=5, feedback="Problem resolved very fast!",
    ),
    dict(
        title="No water supply in Hostel D",
        description="There has been no water supply in Hostel D since this morning. Students cannot bathe or use washroom.",
        location="Hostel D",
        category="Plumbing", priority="Urgent", status="In Progress",
        student_email="neha@college.edu", staff_email="suresh@college.edu",
        resolution=None,
    ),
]


def seed():
    with app.app_context():
        ensure_schema()

        # Clear existing data
        Complaint.query.delete()
        User.query.delete()
        db.session.commit()

        # Create users
        user_map = {}
        for u in USERS:
            user = User(name=u["name"], email=u["email"], role=u["role"], department=u["department"])
            user.set_password(u["password"])
            db.session.add(user)
            db.session.flush()  # get the ID without committing
            user_map[u["email"]] = user

        db.session.commit()

        # Create complaints
        for c in COMPLAINTS:
            student = user_map[c["student_email"]]
            staff   = user_map.get(c["staff_email"]) if c.get("staff_email") else None
            complaint = Complaint(
                title       = c["title"],
                description = c["description"],
                location    = c["location"],
                category    = c["category"],
                priority    = c["priority"],
                status      = c["status"],
                student_id  = student.id,
                assigned_to = staff.id if staff else None,
                resolution  = c.get("resolution"),
                rating      = c.get("rating"),
                feedback    = c.get("feedback"),
            )
            db.session.add(complaint)

        db.session.commit()
        print("✅ Sample data seeded successfully!")
        print("\n📋 Demo Login Credentials:")
        print("  Admin  : admin@college.edu  / admin123")
        print("  Staff  : ravi@college.edu   / staff123")
        print("  Student: rahul@college.edu  / student123")


if __name__ == "__main__":
    seed()
