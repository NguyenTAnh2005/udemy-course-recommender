from pydantic import BaseModel


class Course(BaseModel):
    id: int
    title: str
    url: str
    topic: str
    levels: str | None = None
    rating: float | None = None
    num_ratings: int | None = None
    hours: float | None = None
    lectures: int | None = None
    price_now: int | None = None
    price_list: int | None = None
    discount_pct: float | None = None
    cluster: int


class CourseList(BaseModel):
    total: int
    page: int
    page_size: int
    items: list[Course]


class Filters(BaseModel):
    topics: list[str]
    levels: list[str]
    clusters: list[int]
    min_price: int | None
    max_price: int | None