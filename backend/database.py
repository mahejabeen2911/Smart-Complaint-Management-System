"""
database.py - Creates the SQLAlchemy object that we share across all model files.
This avoids circular imports — we import 'db' from here everywhere.
"""

from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import inspect, text

db = SQLAlchemy()


def ensure_schema():
    """Create missing tables and migrate closed complaints to resolved."""
    db.create_all()
    with db.engine.begin() as connection:
        connection.execute(
            text("UPDATE complaints SET status = 'Resolved' WHERE status = 'Closed'")
        )

    if db.engine.dialect.name == "mysql":
        status_column = next(
            column
            for column in inspect(db.engine).get_columns("complaints")
            if column["name"] == "status"
        )
        if "Closed" in getattr(status_column["type"], "enums", []):
            nullability = "NULL" if status_column["nullable"] else "NOT NULL"
            default = status_column["default"]
            default_clause = f" DEFAULT {default}" if default is not None else ""
            with db.engine.begin() as connection:
                connection.execute(text(
                    "ALTER TABLE complaints MODIFY COLUMN status "
                    "ENUM('Pending', 'Assigned', 'In Progress', 'Resolved') "
                    f"{nullability}{default_clause}"
                ))
