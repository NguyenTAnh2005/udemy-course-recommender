from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.decomposition import PCA

BASE = Path(__file__).resolve().parent.parent
OUT_DIR = BASE / "analysis" / "output"
IN_CSV = OUT_DIR / "features_scaled.csv"

FEATS = ["price_list", "rating", "num_ratings", "hours", "lectures", "discount_pct"]

Z = pd.read_csv(IN_CSV)
X = Z[FEATS].values

# 1. PCA đầy đủ 6 thành phần để xem phương sai giải thích
full = PCA(random_state=42).fit(X)
ratio = full.explained_variance_ratio_
ev = pd.DataFrame({
    "pc": [f"PC{i + 1}" for i in range(len(ratio))],
    "explained_ratio": ratio,
    "cumulative": np.cumsum(ratio),
})
ev.to_csv(OUT_DIR / "pca_explained.csv", index=False)
print(ev.round(4).to_string(index=False))

# 2. PCA 2 chiều để vẽ scatter
pca = PCA(n_components=2, random_state=42)
P = pca.fit_transform(X)
pd.DataFrame({"url": Z["url"], "pc1": P[:, 0], "pc2": P[:, 1]}) \
    .to_csv(OUT_DIR / "pca_2d.csv", index=False)

loadings = pd.DataFrame(pca.components_.T, index=FEATS, columns=["PC1", "PC2"])
loadings.to_csv(OUT_DIR / "pca_loadings.csv")
print("\nLoadings:\n", loadings.round(3))
print(f"\nPC1 + PC2 giải thích {ratio[:2].sum():.1%} phương sai")

# 3. Scree plot
fig, ax = plt.subplots(figsize=(6, 4))
ax.bar(ev["pc"], ev["explained_ratio"] * 100, color="#4c72b0")
ax.plot(ev["pc"], ev["cumulative"] * 100, "o-", color="#c44e52", label="Tích lũy")
ax.set_ylabel("Phương sai giải thích (%)")
ax.set_title("PCA - Scree plot")
ax.legend()
fig.tight_layout()
fig.savefig(OUT_DIR / "pca_scree.png", dpi=150)
plt.close(fig)