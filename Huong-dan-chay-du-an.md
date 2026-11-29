# Hướng dẫn chạy dự án

Dự án gồm 3 phần: **cào dữ liệu** (`scripts/`), **phân tích** (`analysis/`) và **dashboard** (`web/frontend/`).
Dữ liệu và file JSON đã có sẵn trong repo, nên nếu chỉ muốn xem dashboard thì làm **Cách 1** là đủ.

## Yêu cầu

- Node.js 18 trở lên (kèm npm)
- Python 3.10 trở lên (chỉ cần khi chạy lại phần phân tích)
- Trình duyệt (Chrome, Brave, Edge...) nếu muốn cào lại dữ liệu

## Cách 1: Chạy dashboard (nhanh nhất)

Mở terminal tại thư mục gốc của dự án (thư mục `CODE`):

```bash
cd web/frontend
npm install
npm run dev
```

Mở địa chỉ hiển thị trong terminal (thường là `http://localhost:5173`).

Dashboard đọc dữ liệu từ các file JSON trong `web/frontend/public/data/`:
`summary.json`, `clusters.json`, `breakdown.json`, `points.json`, `courses.json`.

## Cách 2: Chạy lại toàn bộ phân tích

### Bước 1. Cài môi trường Python

Tại thư mục gốc `CODE`:

```bash
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r analysis/requirements.txt
```

### Bước 2. Chạy các script theo thứ tự

```bash
python analysis/clean.py        # data/raw_data.csv  -> data/clean_data.csv
python analysis/kmeans.py       # data/clean_data.csv -> data/clustered_data.csv + analysis/output/
python analysis/level_price.py  # phân bố level và giá hiện tại theo cụm
python analysis/export_json.py  # xuất JSON vào web/frontend/public/data/
```

Sau khi chạy `export_json.py`, kiểm tra số liệu: silhouette in ra phải xấp xỉ **0.2968** (K = 4).
Có thể dùng `web/frontend/public/data/check_json.py` để kiểm tra các file JSON.

| Script           | Đầu vào                                      | Đầu ra                                                                             |
| ---------------- | -------------------------------------------- | ---------------------------------------------------------------------------------- |
| `clean.py`       | `data/raw_data.csv`                          | `data/clean_data.csv` (1473 dòng)                                                  |
| `kmeans.py`      | `data/clean_data.csv`                        | `data/clustered_data.csv`, `analysis/output/` (profile cụm, hình PCA, hình chọn K) |
| `level_price.py` | `data/clustered_data.csv`                    | `analysis/output/level_by_cluster_*.csv`, `price_now_by_cluster.csv`               |
| `export_json.py` | `data/clustered_data.csv` và các file output | JSON trong `web/frontend/public/data/`                                             |

Sau đó chạy lại dashboard như Cách 1.

## Cách 3: Cào lại dữ liệu từ Udemy

Dữ liệu cào bằng script JavaScript chạy trực tiếp trong trình duyệt, không cần Selenium hay Playwright.

1. Mở trang kết quả tìm kiếm Udemy của một chủ đề (Python, Lập trình web, Tiếng Anh, Thiết kế đồ họa, Kinh doanh).
2. Nhấn `F12`, chọn tab **Console**.
3. Dán nội dung `scripts/collect_data.js` rồi chạy. Script gom các thẻ khóa học trên trang và lưu vào `localStorage` theo chủ đề (`TOPIC`). Lặp lại cho từng trang kết quả và từng chủ đề.
4. Khi đã gom xong, dán `scripts/export_csv.js` vào Console để tải file CSV.
5. Lưu file thành `data/raw_data.csv` (nên giữ một bản sao `data/raw_data_backup.csv`), rồi chạy lại từ **Cách 2, Bước 2**.

Lưu ý: chỉ thu thập thông tin hiển thị công khai trên thẻ khóa học. Giao diện Udemy có thể thay đổi nên script có thể cần chỉnh lại.

## Cấu trúc thư mục

```
CODE
├── analysis/      Mã Python (clean, kmeans, level_price, export_json, export_point) và output/
├── data/          raw_data.csv, raw_data_backup.csv, clean_data.csv, clustered_data.csv
├── docs/          ke-hoach-thuc-hien.md
├── scripts/       collect_data.js, export_csv.js
└── web/frontend/  Dashboard React + Vite
    ├── public/data/   Các file JSON cho dashboard
    └── src/           App.jsx, components/, hooks/useData.js, lib/format.js
```

## Xử lý lỗi thường gặp

- **`npm install` báo lỗi:** kiểm tra `node -v` (cần 18 trở lên), xóa thư mục `node_modules` và `package-lock.json` rồi cài lại.
- **Dashboard trắng hoặc không có dữ liệu:** kiểm tra các file JSON có trong `web/frontend/public/data/` không; nếu thiếu, chạy lại `analysis/export_json.py`.
- **`ModuleNotFoundError` khi chạy Python:** chưa kích hoạt môi trường ảo hoặc chưa chạy `pip install -r analysis/requirements.txt`.
- **Script báo không tìm thấy file CSV:** chạy lệnh Python từ thư mục gốc `CODE`, không chạy từ bên trong `analysis/`.
