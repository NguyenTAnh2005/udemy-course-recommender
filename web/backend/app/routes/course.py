import sqlite3
from typing import Literal

from fastapi import APIRouter, Depends, Query

from app.db import get_db
from app.schemas import Course, CourseList, Filters

router = APIRouter(prefix="/api/courses", tags=["courses"])

# Whitelist: khóa = giá trị client gửi, giá trị = tên cột thật trong SQL
SORT_COLUMNS = {
    "num_ratings": "num_ratings",
    "rating": "rating",
    "price_now": "price_now",
    "hours": "hours",
    "discount_pct": "discount_pct",
    "title": "title",
}

SELECT_COLS = (
    "rowid AS id, title, url, topic, levels, rating, num_ratings, "
    "hours, lectures, price_now, price_list, discount_pct, cluster"
)

def build_where(q, cluster, topic, level, min_price, max_price,
                min_rating, min_ratings):
    """Trả về (chuỗi WHERE, list params). Dùng chung cho COUNT và SELECT."""
    clauses: list[str] = []
    params: list = []

    if q:
        clauses.append("title LIKE ?")
        params.append(f"%{q}%")
    if cluster:
        clauses.append(f"cluster IN ({','.join('?' * len(cluster))})")
        params.extend(cluster)
    if topic:
        clauses.append(f"topic IN ({','.join('?' * len(topic))})")
        params.extend(topic)
    if level:
        clauses.append("levels = ?")
        params.append(level)
    if min_price is not None:
        clauses.append("price_now >= ?")
        params.append(min_price)
    if max_price is not None:
        clauses.append("price_now <= ?")
        params.append(max_price)
    if min_rating is not None:
        clauses.append("rating >= ?")
        params.append(min_rating)
    if min_ratings is not None:
        clauses.append("num_ratings >= ?")
        params.append(min_ratings)

    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    return where, params


# Phải khai báo /filters TRƯỚC /{id} để không bị nuốt route
@router.get("/filters", response_model=Filters)
def get_filters(db: sqlite3.Connection = Depends(get_db)):
    topics = [r[0] for r in db.execute(
        "SELECT DISTINCT topic FROM courses ORDER BY topic")]
    levels = [r[0] for r in db.execute(
        "SELECT DISTINCT levels FROM courses WHERE levels IS NOT NULL ORDER BY levels")]
    clusters = [r[0] for r in db.execute(
        "SELECT DISTINCT cluster FROM courses ORDER BY cluster")]
    row = db.execute(
        "SELECT MIN(price_now), MAX(price_now) FROM courses").fetchone()
    return Filters(topics=topics, levels=levels, clusters=clusters,
                   min_price=row[0], max_price=row[1])


@router.get("", response_model=CourseList)
def search_courses(
    q: str | None = None,
    cluster: list[int] = Query(default=[]),
    topic: list[str] = Query(default=[]),
    level: str | None = None,
    min_price: int | None = Query(default=None, ge=0),
    max_price: int | None = Query(default=None, ge=0),
    min_rating: float | None = Query(default=None, ge=0, le=5),
    min_ratings: int | None = Query(default=None, ge=0),
    sort: Literal["num_ratings", "rating", "price_now",
                  "hours", "discount_pct", "title"] = "num_ratings",
    order: Literal["asc", "desc"] = "desc",
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: sqlite3.Connection = Depends(get_db),
):
    where, params = build_where(q, cluster, topic, level, min_price,
                                max_price, min_rating, min_ratings)

    total = db.execute(
        f"SELECT COUNT(*) FROM courses {where}", params).fetchone()[0]

    # sort/order đã được Literal kiểm tra + map qua whitelist,
    # nên nối chuỗi ở đây là an toàn. rowid để phân trang ổn định.
    order_sql = "ASC" if order == "asc" else "DESC"
    sql = (
        f"SELECT {SELECT_COLS} FROM courses {where} "
        f"ORDER BY {SORT_COLUMNS[sort]} {order_sql}, rowid "
        f"LIMIT ? OFFSET ?"
    )
    rows = db.execute(sql, [*params, page_size, (page - 1) * page_size]).fetchall()

    return CourseList(
        total=total,
        page=page,
        page_size=page_size,
        items=[Course(**dict(r)) for r in rows],
    )