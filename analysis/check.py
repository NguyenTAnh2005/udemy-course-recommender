from pathlib import Path
import pandas as pd

BASE = Path(__file__).resolve().parent.parent
IN_CSV = BASE / "data" / "clean_data.csv"

d = pd.read_csv(IN_CSV)

print("Trung vị rating:", d["rating"].median())
print(d["rating"].describe().round(2))
print("Số dòng rating < 3.2:", (d["rating"] < 3.2).sum())
print(d["rating"].quantile([0.005, 0.01, 0.02, 0.05]).round(2))