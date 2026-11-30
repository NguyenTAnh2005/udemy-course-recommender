import json
from functools import lru_cache
from pathlib import Path

import numpy as np

MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "cluster_model.json"


@lru_cache(maxsize=1)
def load_model() -> dict:
    m = json.loads(MODEL_PATH.read_text(encoding="utf-8"))
    m["_mean"] = np.array(m["mean"])
    m["_scale"] = np.array(m["scale"])
    m["_cent"] = np.array(m["centroids"])
    return m


def predict(values: dict) -> dict:
    m = load_model()
    feats = m["features"]
    x = np.array([float(values[f]) for f in feats])

    warnings = []
    for f, v in zip(feats, x):
        r = m["ranges"][f]
        if v < r["min"] or v > r["max"]:
            lab = m["feature_info"][f]["label"]
            warnings.append(f"{lab} nằm ngoài khoảng dữ liệu huấn luyện "
                            f"({r['min']:,.4g} – {r['max']:,.4g}), kết quả kém tin cậy.")

    x[feats.index("rating")] = max(x[feats.index("rating")], m["rating_floor"])
    for f in m["log_cols"]:
        i = feats.index(f)
        x[i] = np.log1p(x[i])
    z = (x - m["_mean"]) / m["_scale"]

    d = np.linalg.norm(m["_cent"] - z, axis=1)
    e = np.exp(-(d ** 2 - (d ** 2).min()))
    aff = e / e.sum()  # độ gần tương đối, KHÔNG phải xác suất đã hiệu chỉnh

    best = int(d.argmin())
    cid = m["cluster_ids"][best]
    scores = [{
        "cluster": c, "name": m["names"][str(c)],
        "distance": round(float(d[i]), 4), "affinity": round(float(aff[i]), 4),
    } for i, c in enumerate(m["cluster_ids"])]

    med = m["cluster_median"][str(cid)]
    compare = [{"feature": f, "value": float(values[f]), "cluster_median": med[f]} for f in feats]

    return {
        "cluster": cid,
        "name": m["names"][str(cid)],
        "desc": m["descs"][str(cid)],
        "affinity": round(float(aff[best]), 4),
        "scores": scores,
        "compare": compare,
        "warnings": warnings,
    }


def meta() -> dict:
    m = load_model()
    return {
        "features": [{"key": f, **m["feature_info"][f], **m["ranges"][f]} for f in m["features"]],
        "clusters": [{"cluster": c, "name": m["names"][str(c)], "desc": m["descs"][str(c)]}
                     for c in m["cluster_ids"]],
    }