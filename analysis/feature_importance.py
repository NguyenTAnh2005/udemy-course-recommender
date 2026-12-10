"""
Phân tích đặc trưng nào tác động chính lên cụm K-means (K = 3).

Cách chạy (đặt cạnh level_price.py, hoặc truyền đường dẫn CSV):
    python feature_importance.py duong_dan_file.csv

CSV cần có các cột: num_ratings, rating, hours, lectures, price_list, discount_pct
(cột 'cluster' có sẵn thì dùng luôn, không có thì script tự chạy KMeans K=3).
"""
import sys
from pathlib import Path
import numpy as np
import pandas as pd
from scipy import stats
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
import matplotlib.pyplot as plt

# ---------- 1. Đọc dữ liệu ----------
# Mặc định: ../data/clustered_data.csv tính từ vị trí file .py (không phụ thuộc thư mục đang đứng)
BASE = Path(__file__).resolve().parent
path = Path(sys.argv[1]) if len(sys.argv) > 1 else BASE.parent / "data" / "clustered_data.csv"
print("Đọc file:", path)
df = pd.read_csv(path)
print("Các cột có trong file:", list(df.columns))

FEATURES = ["num_ratings", "rating", "hours", "lectures", "price_list", "discount_pct"]
SKEWED = ["num_ratings", "hours", "lectures", "price_list"]

missing = [c for c in FEATURES if c not in df.columns]
if missing:
    sys.exit(f"Thiếu cột: {missing}. Đổi tên trong FEATURES cho khớp file CSV.")

for c in FEATURES:
    df[c] = pd.to_numeric(df[c], errors="coerce")
df = df.dropna(subset=FEATURES).reset_index(drop=True)

# ---------- 2. Tiền xử lý: log1p + StandardScaler ----------
X = df[FEATURES].copy()
X[SKEWED] = np.log1p(X[SKEWED])
Xs = StandardScaler().fit_transform(X)
Xs = pd.DataFrame(Xs, columns=FEATURES)

# ---------- 3. Nhãn cụm ----------
if "cluster" in df.columns:
    labels = df["cluster"].astype(int).values
    print("Dùng cột 'cluster' có sẵn trong file.")
else:
    labels = KMeans(n_clusters=3, n_init=10, random_state=42).fit_predict(Xs)
    print("Không có cột 'cluster' -> chạy KMeans K=3 (số thứ tự cụm có thể khác slide).")

Xs["cluster"] = labels
pd.set_option("display.width", 160)

# ---------- 4. Tâm cụm (z-score) ----------
# Giá trị càng xa 0 thì đặc trưng đó càng "định hình" cụm.
centroids = Xs.groupby("cluster")[FEATURES].mean().round(2)
print("\n== 1) Tâm cụm (z-score, sau log1p + scale) ==")
print(centroids)

# ---------- 5. ANOVA: đặc trưng nào phân biệt các cụm mạnh nhất ----------
rows = []
for f in FEATURES:
    groups = [Xs.loc[Xs.cluster == k, f] for k in sorted(Xs.cluster.unique())]
    F, p = stats.f_oneway(*groups)
    grand = Xs[f].mean()
    ss_between = sum(len(g) * (g.mean() - grand) ** 2 for g in groups)
    ss_total = ((Xs[f] - grand) ** 2).sum()
    rows.append({"feature": f, "F": F, "p_value": p, "eta_squared": ss_between / ss_total})

anova = pd.DataFrame(rows).sort_values("eta_squared", ascending=False).set_index("feature")
print("\n== 2) ANOVA theo cụm (eta_squared càng gần 1 càng quan trọng) ==")
print(anova.round(4))

# ---------- 6. PCA loadings (liên hệ với biểu đồ slide 7) ----------
pca = PCA(n_components=2).fit(Xs[FEATURES])
loadings = pd.DataFrame(pca.components_.T, index=FEATURES, columns=["PC1", "PC2"]).round(3)
print("\n== 3) PCA loadings ==")
print(loadings)
print("Tỷ lệ phương sai giải thích:", pca.explained_variance_ratio_.round(3))

# ---------- 7. Vẽ heatmap tâm cụm ----------
fig, ax = plt.subplots(figsize=(8, 3.5))
im = ax.imshow(centroids.values, cmap="RdBu_r", vmin=-2, vmax=2, aspect="auto")
ax.set_xticks(range(len(FEATURES)))
ax.set_xticklabels(FEATURES, rotation=30, ha="right")
ax.set_yticks(range(len(centroids)))
ax.set_yticklabels([f"Cụm {k}" for k in centroids.index])
for i in range(centroids.shape[0]):
    for j in range(centroids.shape[1]):
        ax.text(j, i, f"{centroids.values[i, j]:.2f}", ha="center", va="center", fontsize=9)
fig.colorbar(im, ax=ax, label="z-score")
ax.set_title("Tâm cụm theo từng đặc trưng")
plt.tight_layout()
plt.savefig("centroid_heatmap.png", dpi=150)
print("\nĐã lưu centroid_heatmap.png")