# backend/models/__init__.py
# Import all models so SQLAlchemy can find them when db.create_all() is called.

from .user import User
from .complaint import Complaint
