import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "data" / "courses.db"


def get_db():
    # check_same_thread=False: FastAPI chạy dependency và endpoint
    # có thể ở các thread khác nhau
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()