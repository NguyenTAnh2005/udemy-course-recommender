from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

BASE = Path(__file__).resolve().parent.parent
IN_CSV = BASE / "data" / "clean_data.csv"
OUT_DIR = BASE / "analysis" / "output"
OUT_DIR.mkdir(parents=True, exist_ok=True)

FEATS = ["price_list", "rating", "num_ratings", "hours", "lectures", "discount_pct"]
LOG_COLS = ["price_list", "num_ratings", "hours", "lectures"]
RATING_FLOOR = 3.2   # rating thấp hơn mức này được gộp về 3.2

d = pd.read_csv(IN_CSV)
X = d[FEATS].copy()

# Đặt sàn cho rating
n_clip = (X["rating"] < RATING_FLOOR).sum()
X["rating"] = X["rating"].clip(lower=RATING_FLOOR)
print(f"Số dòng rating bị gộp về {RATING_FLOOR}: {n_clip}")

# Log1p cho các cột lệch, chuẩn hóa cho tất cả các cột
X[LOG_COLS] = np.log1p(X[LOG_COLS])
Z = pd.DataFrame(StandardScaler().fit_transform(X), columns=FEATS)
Z.insert(0, "url", d["url"].values)
Z.to_csv(OUT_DIR / "features_scaled.csv", index=False)

print("Shape:", Z.shape)
print(Z[FEATS].describe().loc[["mean", "std", "min", "max"]].round(2))