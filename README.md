# Smart Complaint Management System

A web application for submitting and managing complaints. It provides separate workflows for users, staff, and administrators to help track complaints and manage their progress.

## Features

- User authentication
- Complaint submission and tracking
- Staff and admin complaint-management routes
- Complaint status management

## Technologies

- **Frontend:** React, Vite, JavaScript
- **Backend:** Python, Flask, Flask-SQLAlchemy
- **Database:** SQL database (PyMySQL is included for MySQL connectivity)
- **Other libraries:** Flask-CORS, scikit-learn, NumPy

## Requirements

- Python
- Node.js and npm
- A database configured for the backend

## Setup and Run

### 1. Backend

From the project root, open a terminal and run:

```powershell
.\.venv\Scripts\Activate.ps1
pip install -r .\backend\requirements.txt
python .\backend\app.py
```

### 2. Frontend

Open a new terminal and run:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL shown in the terminal to access the application.
