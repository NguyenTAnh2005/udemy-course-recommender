"""Xuất mô hình gán cụm (scaler + centroid) ra JSON cho backend.
Chạy lại mỗi khi chạy lại kmeans.py:  python analysis/train_model.py
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd

BASE = Path(__file__).resolve().parent.parent
CSV = BASE / "data" / "clustered_data.csv"
META = BASE / "analysis" / "cluster_meta.json"
OUT = BASE / "web" / "backend" / "models" / "cluster_model.json"

FEATS = ["price_list", "rating", "num_ratings", "hours", "lectures", "discount_pct"]
LOG_COLS = ["price_list", "num_ratings", "hours", "lectures"]
RATING_FLOOR = 3.2  # giống features.py
INFO = {
    "price_list": {"label": "Giá gốc", "unit": "VND"},
    "rating": {"label": "Điểm đánh giá", "unit": "★"},
    "num_ratings": {"label": "Số lượt đánh giá", "unit": "lượt"},
    "hours": {"label": "Thời lượng", "unit": "giờ"},
    "lectures": {"label": "Số bài giảng", "unit": "bài"},
    "discount_pct": {"label": "Giảm giá", "unit": "%"},
}


def preprocess(df):
    X = df[FEATS].astype(float).copy()
    X["rating"] = X["rating"].clip(lower=RATING_FLOOR)
    X[LOG_COLS] = np.log1p(X[LOG_COLS])
    return X.to_numpy()


d = pd.read_csv(CSV).dropna(subset=FEATS + ["cluster"])
labels = d["cluster"].astype(int).to_numpy()
ids = sorted(set(labels.tolist()))

X = preprocess(d)
mean, scale = X.mean(axis=0), X.std(axis=0)  # ddof=0 như StandardScaler
Z = (X - mean) / scale
centroids = np.vstack([Z[labels == c].mean(axis=0) for c in ids])

# kiểm chứng: gán lại bằng centroid gần nhất phải khớp nhãn K-means
dist = np.linalg.norm(Z[:, None, :] - centroids[None, :, :], axis=2)
pred = np.array(ids)[dist.argmin(axis=1)]
agree = float((pred == labels).mean())
print(f"Khớp nhãn K-means: {agree:.4%} trên {len(d)} khóa")
if agree < 0.995:
    raise SystemExit("Không khớp -> tiền xử lý khác features.py (thứ tự cột / kẹp rating / log1p). Kiểm tra lại.")

meta = json.loads(META.read_text(encoding="utf-8"))
q = d[FEATS].quantile([0, .05, .5, .95, 1])
ranges = {f: {"min": q.loc[0, f], "p5": q.loc[.05, f], "median": q.loc[.5, f],
              "p95": q.loc[.95, f], "max": q.loc[1, f]} for f in FEATS}
profiles = {str(c): d.loc[d["cluster"] == c, FEATS].median().to_dict() for c in ids}

model = {
    "features": FEATS,
    "log_cols": LOG_COLS,
    "rating_floor": RATING_FLOOR,
    "mean": mean.tolist(),
    "scale": scale.tolist(),
    "centroids": centroids.tolist(),
    "cluster_ids": ids,
    "names": meta["names"],
    "descs": meta["descs"],
    "feature_info": INFO,
    "ranges": ranges,
    "cluster_median": profiles,
}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(model, ensure_ascii=False, indent=1, default=float), encoding="utf-8")
print(f"Đã ghi {OUT}")