-- database_setup.sql
-- Run this in MySQL Workbench or MySQL CLI to create the database.
-- After this, run: python seed_data.py  to add sample data.

CREATE DATABASE IF NOT EXISTS smart_complaint_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smart_complaint_db;

-- Flask-SQLAlchemy will create the tables automatically when you run app.py
-- But here is the manual SQL for reference / viva explanation:

-- Users table (students, admins, staff — all in one table)
CREATE TABLE IF NOT EXISTS users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    email       VARCHAR(150)  NOT NULL UNIQUE,
    password    VARCHAR(255)  NOT NULL,
    role        ENUM('student','admin','staff') NOT NULL,
    department  VARCHAR(100),
    phone       VARCHAR(30),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Complaints table (the main data)
CREATE TABLE IF NOT EXISTS complaints (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(200) NOT NULL,
    description TEXT         NOT NULL,
    location    VARCHAR(200) NOT NULL,
    photo_url   VARCHAR(500),

    category    ENUM('Electrical','Plumbing','Wi-Fi/Internet','Furniture','Cleaning','Other') DEFAULT 'Other',
    priority    ENUM('Low','Medium','High','Critical') DEFAULT 'Medium',
    status      ENUM('Pending','Assigned','In Progress','Resolved','Closed') DEFAULT 'Pending',

    student_id  INT NOT NULL,
    assigned_to INT,

    resolution  TEXT,
    proof_photo VARCHAR(500),

    rating      INT,
    feedback    TEXT,

    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (student_id)  REFERENCES users(id),
    FOREIGN KEY (assigned_to) REFERENCES users(id)
);
