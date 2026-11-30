import argparse
import json
import shutil
from pathlib import Path

import numpy as np
import pandas as pd

BASE = Path(__file__).resolve().parent.parent
OUT_DIR = BASE / "analysis" / "output"
CLUSTERED_CSV = BASE / "data" / "clustered_data.csv"
SEL_CSV = OUT_DIR / "k_selection.csv"
PCA_EXPL_CSV = OUT_DIR / "pca_explained.csv"
PCA_PNG = OUT_DIR / "clusters_pca.png"
DEFAULT_JSON_DIR = BASE / "web" / "frontend" / "public" / "data"

FEATS = ["price_list", "rating", "num_ratings", "hours", "lectures", "discount_pct"]
LEVEL_ORDER = ["Beginner", "Intermediate", "Expert", "All Levels", "Missing"]
N_PRICE_BINS = 5  # số khoảng giá (chia theo phân vị toàn bộ dữ liệu)

# Sau khi phân tích xong, đặt tên cụm ở đây rồi chạy lại, ví dụ:
CLUSTER_NAMES = {}
# Mô tả tự điền sau khi phân tích xong; cụm nào không có sẽ dùng mô tả tự sinh
# CLUSTER_DESCS = {0: "Khóa ngắn, ít người học...", 1: "..."}
CLUSTER_DESCS = {}

ap = argparse.ArgumentParser()
ap.add_argument("--k", type=int, default=3, help="số cụm đã chốt (mặc định 3)")
ap.add_argument("--out", type=Path, default=DEFAULT_JSON_DIR, help="thư mục xuất JSON")
args = ap.parse_args()
OUT_JSON = args.out
OUT_JSON.mkdir(parents=True, exist_ok=True)


def clean(o):
    """Đưa về kiểu JSON hợp lệ: numpy -> python, NaN -> None, làm tròn float."""
    if isinstance(o, dict):
        return {str(k): clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return [clean(v) for v in o]
    if isinstance(o, np.bool_):
        return bool(o)
    if isinstance(o, (np.integer,)):
        return int(o)
    if isinstance(o, (np.floating, float)):
        return None if np.isnan(o) else round(float(o), 4)
    return o


def dump(name, obj):
    path = OUT_JSON / f"{name}.json"
    path.write_text(json.dumps(clean(obj), ensure_ascii=False, separators=(",", ":")),
                    encoding="utf-8")
    print(f"  {name}.json  ({path.stat().st_size / 1024:.1f} KB)")


def _lvl(v, ref, lo=0.75, hi=1.25):
    """So giá trị với mức chung -> 'thấp' / 'trung bình' / 'cao'."""
    if not ref:
        return "trung bình"
    r = v / ref
    return "cao" if r >= hi else "thấp" if r <= lo else "trung bình"


def auto_desc(s):
    """Mô tả ngắn tự sinh từ trung vị của cụm so với trung vị toàn bộ."""
    g = {f: d[f].median() for f in FEATS}
    m = {f: s[f].median() for f in FEATS}
    rating_lvl = ("cao" if m["rating"] - g["rating"] >= 0.15
                  else "thấp" if m["rating"] - g["rating"] <= -0.15
                  else "trung bình")
    return (
        f"Giá niêm yết {_lvl(m['price_list'], g['price_list'])} (~{m['price_list'] / 1000:,.0f}k), "
        f"đánh giá {rating_lvl} ({m['rating']:.1f}★), "
        f"lượt đánh giá {_lvl(m['num_ratings'], g['num_ratings'])} (~{m['num_ratings']:,.0f}), "
        f"thời lượng {_lvl(m['hours'], g['hours'])} (~{m['hours']:.1f} giờ), "
        f"{_lvl(m['lectures'], g['lectures'])} số bài giảng (~{m['lectures']:,.0f}), "
        f"giảm giá {_lvl(m['discount_pct'], g['discount_pct'])} (~{m['discount_pct']:.0f}%)."
    )


# ---------- đọc & kiểm tra ----------
d = pd.read_csv(CLUSTERED_CSV)
if "levels" not in d.columns and "level" in d.columns:
    d = d.rename(columns={"level": "levels"})
d["levels"] = d["levels"].fillna("Missing")

ids = sorted(int(c) for c in d["cluster"].unique())
K = len(ids)
if K != args.k or ids != list(range(K)):
    raise SystemExit(f"clustered_data.csv có cụm {ids} (K={K}), không khớp --k {args.k}. "
                     f"Chạy lại: python analysis/kmeans.py --k {args.k}")
if not d["url"].is_unique:
    raise SystemExit("clustered_data.csv có url trùng.")
med = d.groupby("cluster")["num_ratings"].median()
if not med.is_monotonic_increasing:
    print("CẢNH BÁO: median num_ratings không tăng theo số cụm, kiểm tra lại cách đánh số cụm.")

sel = pd.read_csv(SEL_CSV)
sil = float(sel.loc[sel["k"] == K, "silhouette"].iloc[0])

print(f"Đọc {len(d)} khóa học, K={K}, silhouette={sil:.4f}")
print(f"Xuất vào {OUT_JSON}")


def cname(c):
    return CLUSTER_NAMES.get(c, f"Cụm {c}")


def pca_explained_list():
    """Trả về mảng số [0.41, 0.23, ...] (tỉ lệ phương sai mỗi PC)."""
    if not PCA_EXPL_CSV.exists():
        return []
    e = pd.read_csv(PCA_EXPL_CSV)
    num = e.select_dtypes("number")
    for col in ("explained_variance_ratio", "explained_variance", "explained"):
        if col in num.columns:
            return num[col].tolist()
    return num.iloc[:, -1].tolist()  # không rõ tên cột -> lấy cột số cuối


# ---------- summary.json ----------
summary = {
    "n_courses": len(d),
    "n_clusters": K,
    "silhouette": sil,
    "features": FEATS,
    "topics": sorted(d["topic"].unique()),
    "k_selection": sel[["k", "silhouette", "davies_bouldin", "inertia",
                        "min_cluster_size"]].to_dict("records"),
    "pca_explained": pca_explained_list(),
}
dump("summary", summary)

# ---------- clusters.json ----------
clusters = []
for c in ids:
    s = d[d["cluster"] == c]
    row = {
        "cluster": c,
        "name": cname(c),
        "desc": CLUSTER_DESCS.get(c) or auto_desc(s),
        "n_courses": len(s),
        "pct": len(s) / len(d) * 100,
    }
    for f in FEATS:
        row[f"{f}_mean"] = s[f].mean()
        row[f"{f}_median"] = s[f].median()  # gồm cả hours_median
    clusters.append(row)
dump("clusters", clusters)


# ---------- breakdown.json ----------
def stacked_block(series, order=None):
    """{keys: [...], rows: [{cluster, total, <key>: count, ...}]}: mỗi hàng là 1 cụm."""
    ct = pd.crosstab(d["cluster"], series).reindex(index=ids, fill_value=0)
    if order:
        ct = ct[[o for o in order if o in ct.columns]]
    keys = [str(k) for k in ct.columns]
    rows = []
    for c in ids:
        r = ct.loc[c]
        row = {"cluster": c, "total": int(r.sum())}
        for k, v in zip(keys, r):
            row[k] = int(v)
        rows.append(row)
    return {"keys": keys, "rows": rows}


def price_bins(col):
    """Chia khoảng theo phân vị của toàn bộ dữ liệu, nhãn dạng '279k–499k'."""
    s = d[col]
    edges = np.unique(s.quantile(np.linspace(0, 1, N_PRICE_BINS + 1)).to_numpy())
    f = lambda x: f"{x / 1000:,.0f}k"
    labels = [f"{f(lo)}–{f(hi)}" for lo, hi in zip(edges[:-1], edges[1:])]
    return pd.cut(s, bins=edges, labels=labels, include_lowest=True)


def price_now_stats():
    out = []
    for c in ids:
        s = d.loc[d["cluster"] == c, "price_now"].dropna()
        out.append({
            "cluster": c, "count": len(s), "min": s.min(), "p25": s.quantile(.25),
            "median": s.median(), "p75": s.quantile(.75), "max": s.max(), "mean": s.mean(),
        })
    return out


breakdown = {
    "topic_by_cluster": stacked_block(d["topic"]),
    "level_by_cluster": stacked_block(d["levels"], LEVEL_ORDER),
    "price_bin_by_cluster": stacked_block(price_bins("price_now")),
    "price_list_bin_by_cluster": stacked_block(price_bins("price_list")),
    "price_now_stats": price_now_stats(),
}
dump("breakdown", breakdown)

# ---------- ảnh PCA tĩnh (thay cho points.json) ----------
if PCA_PNG.exists():
    shutil.copy(PCA_PNG, OUT_JSON / "clusters_pca.png")
    print("  clusters_pca.png (đã copy)")
else:
    print(f"CẢNH BÁO: không thấy {PCA_PNG}, chạy lại analysis/pca.py")

print("Xong.")