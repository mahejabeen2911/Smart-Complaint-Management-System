"""
config.py - All configuration settings for the Flask app.
Uses SQLite by default — no database installation needed.
"""

import os
from dotenv import load_dotenv

load_dotenv()   # loads variables from .env file automatically

# SQLite file will be created automatically next to this file
_BASE_DIR = os.path.dirname(os.path.abspath(__file__))

class Config:
    # Secret key is used to sign JWT tokens. Keep this secret in production.
    SECRET_KEY = os.environ.get("SECRET_KEY", "smart_complaint_secret_2024")

    # Groq API key — get yours free at https://console.groq.com
    GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")

    # SQLite — file created automatically, no setup needed
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL",
        f"sqlite:///{os.path.join(_BASE_DIR, 'smart_complaint.db')}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Where to save uploaded photos
    UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024   # Max file size: 5 MB
    ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp"}
