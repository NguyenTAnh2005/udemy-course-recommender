from pathlib import Path
import pandas as pd

BASE = Path(__file__).resolve().parent.parent          # thư mục CODE
RAW = BASE / "data" / "raw_data.csv"
OUT_CSV = BASE / "data" / "clean_data.csv"
OUT_DIR = BASE / "analysis" / "output"
OUT_DIR.mkdir(parents=True, exist_ok=True)

log = []
def note(msg):
    print(msg); log.append(msg)

def drop(df, mask, msg):
    n = len(df)
    df = df[~mask]
    note(f"{msg}: loại {n - len(df)} dòng ({n} -> {len(df)})")
    return df

df = pd.read_csv(RAW).rename(columns={"level": "levels"})
note(f"Raw: {len(df)} dòng")

# 1. url trùng
n = len(df)
df = df.drop_duplicates("url")
note(f"Bỏ url trùng: loại {n - len(df)} dòng")

# 2. Khôi phục title hỏng từ slug URL
bad = df["title"].str.match(r"^Rating:", na=False) | (df["title"] == "New")
slug_title = lambda u: u.rstrip("/").split("/course/")[-1].replace("-", " ").title()
df["title_recovered"] = bad
df.loc[bad, "title"] = df.loc[bad, "url"].map(slug_title)
note(f"Khôi phục title từ URL: {bad.sum()} dòng")

# 3. Khóa Free (price_list = 0 hoặc price_now_raw ghi Free)
free = df["price_now_raw"].astype(str).str.contains("free", case=False, na=False) | (df["price_list"] == 0)
df = drop(df, free, "Bỏ khóa Free")

# 5. discount_pct và bỏ dòng thiếu 6 thuộc tính K-means
df["discount_pct"] = (1 - df["price_now"] / df["price_list"]) * 100
feats = ["price_list", "rating", "num_ratings", "hours", "lectures", "discount_pct"]
note("Thiếu theo cột: " + ", ".join(f"{c}={df[c].isna().sum()}" for c in feats))
df = drop(df, df[feats].isna().any(axis=1), "Bỏ dòng thiếu thuộc tính K-means")

# 6. Bất thường
bad_mask = (df["hours"] <= 0) | (df["lectures"] <= 0) | (df["price_list"] <= 0) \
           | (df["discount_pct"] < 0) | (df["discount_pct"] > 100) \
           | (df["rating"] < 0) | (df["rating"] > 5)
df = drop(df, bad_mask, "Bỏ dòng bất thường")

# 7. Trùng theo tổ hợp số liệu (chỉ log + bỏ bản sau)
key = ["topic", "price_list", "price_now", "rating", "num_ratings", "hours", "lectures"]
dup = df.duplicated(key, keep="first")
df = drop(df, dup, "Bỏ dòng trùng tổ hợp số liệu")

note(f"Còn lại: {len(df)} dòng; levels thiếu: {df['levels'].isna().sum()}")
note("Theo topic:\n" + df["topic"].value_counts().to_string())

df.to_csv(OUT_CSV, index=False)
(OUT_DIR / "clean_log.txt").write_text("\n".join(log), encoding="utf-8")