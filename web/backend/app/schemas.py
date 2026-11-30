from pydantic import BaseModel, Field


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


class PredictIn(BaseModel):
    price_list: float = Field(..., gt=0, description="Giá gốc (VND)")
    rating: float = Field(..., ge=1, le=5)
    num_ratings: int = Field(..., ge=0)
    hours: float = Field(..., gt=0)
    lectures: int = Field(..., ge=1)
    discount_pct: float = Field(..., ge=0, le=100)


class ClusterScore(BaseModel):
    cluster: int
    name: str
    distance: float
    affinity: float


class FeatureCompare(BaseModel):
    feature: str
    value: float
    cluster_median: float


class PredictOut(BaseModel):
    cluster: int
    name: str
    desc: str
    affinity: float
    scores: list[ClusterScore]
    compare: list[FeatureCompare]
    warnings: list[str]