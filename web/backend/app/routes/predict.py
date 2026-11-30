from fastapi import APIRouter

from app import predictor
from app.schemas import PredictIn, PredictOut

router = APIRouter(prefix="/api/predict", tags=["predict"])


@router.get("/meta")
def predict_meta():
    """Danh sách trường nhập + khoảng giá trị + thông tin cụm (để frontend dựng form)."""
    return predictor.meta()


@router.post("", response_model=PredictOut)
def predict_cluster(body: PredictIn):
    return predictor.predict(body.model_dump())