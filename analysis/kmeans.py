"""Bước K-means: đánh giá K, chạy K đã chọn, tạo profile cụm.

Input : analysis/output/features_scaled.csv, data/clean_data.csv, analysis/output/pca_2d.csv (tùy chọn)
Output: analysis/output/k_selection.csv / k_selection.png
        analysis/output/cluster_profile.csv, cluster_by_topic.csv, cluster_by_level.csv
        analysis/output/clusters_pca.png (nếu đã chạy pca.py)
        data/clustered_data.csv
"""
import argparse
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.metrics import (silhouette_score, davies_bouldin_score,
                             calinski_harabasz_score, adjusted_rand_score)

BASE = Path(__file__).resolve().parent.parent
OUT_DIR = BASE / "analysis" / "output"
FEAT_CSV = OUT_DIR / "features_scaled.csv"
CLEAN_CSV = BASE / "data" / "clean_data.csv"
PCA_CSV = OUT_DIR / "pca_2d.csv"
OUT_CLUSTERED = BASE / "data" / "clustered_data.csv"

FEATS = ["price_list", "rating", "num_ratings", "hours", "lectures", "discount_pct"]
K_RANGE = range(2, 9)
SEED = 42

ap = argparse.ArgumentParser()
ap.add_argument("--k", type=int, default=3, help="số cụm cuối cùng (mặc định 3)")
K_FINAL = ap.parse_args().k

Z = pd.read_csv(FEAT_CSV)
X = Z[FEATS].values

# 1. Đánh giá nhiều giá trị K
rows = []
for k in K_RANGE:
    km = KMeans(n_clusters=k, n_init=20, random_state=SEED).fit(X)
    rows.append({
        "k": k,
        "inertia": km.inertia_,
        "silhouette": silhouette_score(X, km.labels_),
        "davies_bouldin": davies_bouldin_score(X, km.labels_),
        "calinski_harabasz": calinski_harabasz_score(X, km.labels_),
        "min_cluster_size": int(np.bincount(km.labels_).min()),
    })
sel = pd.DataFrame(rows)
sel.to_csv(OUT_DIR / "k_selection.csv", index=False)
print(sel.round(4).to_string(index=False))

fig, axes = plt.subplots(1, 3, figsize=(13, 3.8))
axes[0].plot(sel["k"], sel["inertia"], "o-"); axes[0].set_title("Elbow (inertia)")
axes[1].plot(sel["k"], sel["silhouette"], "o-", color="#55a868"); axes[1].set_title("Silhouette (cao hơn = tốt)")
axes[2].plot(sel["k"], sel["davies_bouldin"], "o-", color="#c44e52"); axes[2].set_title("Davies-Bouldin (thấp hơn = tốt)")
for a in axes:
    a.set_xlabel("K"); a.axvline(K_FINAL, ls="--", color="gray")
fig.tight_layout()
fig.savefig(OUT_DIR / "k_selection.png", dpi=150)
plt.close(fig)

# 2. Chạy K đã chọn
km = KMeans(n_clusters=K_FINAL, n_init=20, random_state=SEED).fit(X)
labels = km.labels_

# Kiểm tra độ ổn định giữa các seed
aris = [adjusted_rand_score(labels, KMeans(n_clusters=K_FINAL, n_init=20, random_state=s).fit(X).labels_)
        for s in (1, 2, 3, 4)]
print(f"\nK={K_FINAL}: silhouette={silhouette_score(X, labels):.4f}, "
      f"ARI trung bình giữa các seed={np.mean(aris):.3f}")

# 3. Gắn nhãn vào dữ liệu gốc; đánh số lại cụm theo num_ratings tăng dần cho ổn định
d = pd.read_csv(CLEAN_CSV)
lab = pd.DataFrame({"url": Z["url"], "cluster": labels})
d = d.merge(lab, on="url", how="inner")
order = d.groupby("cluster")["num_ratings"].median().sort_values().index
d["cluster"] = d["cluster"].map({old: new for new, old in enumerate(order)})
d.to_csv(OUT_CLUSTERED, index=False)

# 4. Profile cụm (trên dữ liệu gốc, chưa chuẩn hóa)
prof = d.groupby("cluster")[FEATS].median().round(2)
prof.insert(0, "size", d["cluster"].value_counts().sort_index())
prof.insert(1, "pct", (prof["size"] / len(d) * 100).round(1))
prof.to_csv(OUT_DIR / "cluster_profile.csv")
print("\nProfile (median):\n", prof.to_string())

pd.crosstab(d["topic"], d["cluster"]).to_csv(OUT_DIR / "cluster_by_topic.csv")
pd.crosstab(d["topic"], d["cluster"], normalize="index").mul(100).round(1) \
    .to_csv(OUT_DIR / "cluster_by_topic_pct.csv")
pd.crosstab(d["levels"].fillna("Missing"), d["cluster"]).to_csv(OUT_DIR / "cluster_by_level.csv")
print("\nTopic x cluster (% theo topic):\n",
      pd.crosstab(d["topic"], d["cluster"], normalize="index").mul(100).round(1).to_string())

# 5. Scatter PCA tô màu theo cụm (cần chạy pca.py trước)
if PCA_CSV.exists():
    P = pd.read_csv(PCA_CSV).merge(d[["url", "cluster"]], on="url")
    fig, ax = plt.subplots(figsize=(7, 5.5))
    for c in sorted(P["cluster"].unique()):
        s = P[P["cluster"] == c]
        ax.scatter(s["pc1"], s["pc2"], s=6, alpha=0.5, label=f"Cụm {c} (n={len(s)})")
    ax.set_xlabel("PC1"); ax.set_ylabel("PC2")
    ax.set_title(f"K-means K={K_FINAL} trên không gian PCA")
    ax.legend(markerscale=3)
    fig.tight_layout()
    fig.savefig(OUT_DIR / "clusters_pca.png", dpi=150)
    plt.close(fig)
else:
    print("\n(Chưa có pca_2d.csv - chạy pca.py trước nếu muốn vẽ scatter)")