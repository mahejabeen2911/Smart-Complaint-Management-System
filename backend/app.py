"""
app.py - Main entry point for the Flask backend.
This file creates the Flask app, connects it to the database,
registers all routes, and starts the server.
"""

from flask import Flask
from flask_cors import CORS
from database import db, ensure_schema
from config import Config
from routes.auth_routes import auth_bp
from routes.complaint_routes import complaint_bp
from routes.admin_routes import admin_bp
from routes.staff_routes import staff_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Allow React frontend (running on localhost:5173) to talk to this backend
    CORS(app, supports_credentials=True)

    db.init_app(app)

    # Register all route blueprints
    app.register_blueprint(auth_bp,       url_prefix="/api/auth")
    app.register_blueprint(complaint_bp,  url_prefix="/api/complaints")
    app.register_blueprint(admin_bp,      url_prefix="/api/admin")
    app.register_blueprint(staff_bp,      url_prefix="/api/staff")

    return app

if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        ensure_schema()
        print("Database tables ready.")
    app.run(debug=False, threaded=True, port=5000)
