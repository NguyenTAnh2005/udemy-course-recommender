"""Dựng SQLite từ data/clustered_data.csv.

Chạy lại được: xóa DB cũ rồi tạo mới.

Ví dụ:
    python scripts/build_db.py
    python scripts/build_db.py --csv ../../data/clustered_data.csv --db data/courses.db
"""
import argparse
import csv
import sqlite3
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]      # web/backend
PROJECT_ROOT = Path(__file__).resolve().parents[3]     # CODE

DEFAULT_CSV = PROJECT_ROOT / "data" / "clustered_data.csv"
DEFAULT_DB = BACKEND_DIR / "data" / "courses.db"

# cột trong DB -> kiểu: "text" | "int" | "float"
COLUMNS = {
    "url": "text",
    "title": "text",
    "topic": "text",
    "rating": "float",
    "num_ratings": "int",
    "hours": "float",
    "lectures": "int",
    "levels": "text",
    "price_now": "float",
    "price_list": "float",
    "discount_pct": "float",
    "cluster": "int",
}

SCHEMA = """
CREATE TABLE courses (
    id           INTEGER PRIMARY KEY,
    url          TEXT NOT NULL UNIQUE,
    title        TEXT,
    topic        TEXT,
    rating       REAL,
    num_ratings  INTEGER,
    hours        REAL,
    lectures     INTEGER,
    levels       TEXT,
    price_now    REAL,
    price_list   REAL,
    discount_pct REAL,
    cluster      INTEGER
);
"""

INDEXES = ["cluster", "topic", "levels", "price_now", "rating", "num_ratings"]


def to_text(v):
    v = (v or "").strip()
    return v or None


def to_float(v):
    v = (v or "").strip()
    if v == "":
        return None
    try:
        return float(v)
    except ValueError:
        return None


def to_int(v):
    f = to_float(v)
    return None if f is None else int(round(f))


CONVERTERS = {"text": to_text, "float": to_float, "int": to_int}


def read_rows(csv_path: Path):
    with open(csv_path, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        fields = list(reader.fieldnames or [])

        # đổi level -> levels nếu CSV còn tên cũ
        rename = {}
        if "levels" not in fields and "level" in fields:
            rename["level"] = "levels"

        mapped = [rename.get(c, c) for c in fields]
        missing = [c for c in COLUMNS if c not in mapped]
        if missing:
            sys.exit(f"CSV thiếu cột: {missing}\nCột hiện có: {fields}")

        for raw in reader:
            row = {rename.get(k, k): v for k, v in raw.items()}
            yield tuple(CONVERTERS[t](row.get(c)) for c, t in COLUMNS.items())


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--csv", type=Path, default=DEFAULT_CSV, help=f"mặc định: {DEFAULT_CSV}")
    ap.add_argument("--db", type=Path, default=DEFAULT_DB, help=f"mặc định: {DEFAULT_DB}")
    args = ap.parse_args()

    if not args.csv.exists():
        sys.exit(f"Không thấy CSV: {args.csv}")

    # xóa DB cũ (kèm file phụ nếu có)
    args.db.parent.mkdir(parents=True, exist_ok=True)
    for suffix in ("", "-wal", "-shm", "-journal"):
        p = Path(str(args.db) + suffix)
        if p.exists():
            p.unlink()

    rows = list(read_rows(args.csv))

    conn = sqlite3.connect(args.db)
    try:
        conn.executescript(SCHEMA)
        cols = ", ".join(COLUMNS)
        placeholders = ", ".join("?" for _ in COLUMNS)
        before = conn.total_changes
        conn.executemany(
            f"INSERT OR IGNORE INTO courses ({cols}) VALUES ({placeholders})", rows
        )
        inserted = conn.total_changes - before

        for col in INDEXES:
            conn.execute(f"CREATE INDEX idx_courses_{col} ON courses({col})")

        conn.commit()
        conn.execute("ANALYZE")
        conn.execute("VACUUM")
    finally:
        conn.close()

    skipped = len(rows) - inserted
    print(f"CSV: {args.csv}")
    print(f"DB : {args.db}")
    print(f"Đã nạp {inserted} dòng" + (f" (bỏ qua {skipped} dòng trùng url)" if skipped else ""))


if __name__ == "__main__":
    main()