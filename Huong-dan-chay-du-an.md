<div align="center">

# 🚀 Hướng dẫn chạy dự án

**Pipeline phân tích · Backend FastAPI · Dashboard React/Vite**

</div>

---

> [!IMPORTANT]
> Để dùng đầy đủ các trang, cần chạy **cả backend lẫn frontend**. Các lệnh dưới đây giả định terminal đang ở thư mục gốc `code/`.

---

## 📑 Mục lục

- [Yêu cầu môi trường](#-yêu-cầu-môi-trường)
- [Chạy dashboard](#️-chạy-dashboard)
  - [1. Backend](#1️⃣-cài-và-khởi-động-backend)
  - [2. Frontend](#2️⃣-cài-và-khởi-động-frontend)
- [Chạy lại pipeline phân tích](#-chạy-lại-pipeline-phân-tích)
- [Thu thập dữ liệu Udemy](#️-thu-thập-dữ-liệu-udemy)
- [Xử lý lỗi thường gặp](#-xử-lý-lỗi-thường-gặp)

---

## ✅ Yêu cầu môi trường

| Thành phần         | Phiên bản tối thiểu        | Ghi chú                                                                     |
| :----------------- | :------------------------- | :-------------------------------------------------------------------------- |
| 🐍 **Python**      | **3.12+**                  | Phù hợp với phiên bản NumPy được khóa trong `analysis/requirements.txt`     |
| 🟢 **Node.js**     | **20.19+** hoặc **22.13+** | Kèm npm; phù hợp với Vite và các công cụ frontend trong `package-lock.json` |
| 🌐 **Trình duyệt** | Hiện đại                   | Cần nếu muốn thu thập lại dữ liệu từ Udemy                                  |

Kiểm tra phiên bản:

```powershell
python --version
node --version
npm --version
```

---

## 🖥️ Chạy dashboard

### 1️⃣ Cài và khởi động backend

Mở **terminal thứ nhất** tại thư mục gốc `code/`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r web/backend/requirements.txt
```

> [!NOTE]
> Database SQLite **không được lưu trong Git**. Tạo database lần đầu từ `data/clustered_data.csv`:

```powershell
python web/backend/scripts/build_db.py
```

Sau đó chạy API:

```powershell
python -m uvicorn main:app --app-dir web/backend --reload
```

| Dịch vụ               | Địa chỉ                      |
| :-------------------- | :--------------------------- |
| 🌐 API                | <http://127.0.0.1:8000>      |
| 📖 Tài liệu tương tác | <http://127.0.0.1:8000/docs> |

> [!WARNING]
> `build_db.py` **tạo mới và thay thế** database cục bộ nếu đã tồn tại. Chạy lại khi muốn nạp lại dữ liệu CSV vào SQLite.

---

### 2️⃣ Cài và khởi động frontend

Mở **terminal thứ hai** tại thư mục gốc `code/`:

```powershell
cd web/frontend
npm ci
npm run dev
```

Mở địa chỉ Vite in ra trong terminal, thường là **<http://localhost:5173>**.

> [!TIP]
> Vite chuyển tiếp các yêu cầu `/api` tới backend tại cổng 8000. Các trang tổng quan đọc JSON trong `web/frontend/public/data/`; trang danh sách khóa học và trang dự đoán cần **backend đang chạy**.

---

## 🔄 Chạy lại pipeline phân tích

> [!NOTE]
> Chỉ cần làm bước này khi muốn **xử lý lại CSV** hoặc **cập nhật dashboard/mô hình**.

Từ thư mục gốc `code/`, kích hoạt môi trường ảo rồi cài các thư viện phân tích:

```powershell
.\.venv\Scripts\Activate.ps1
python -m pip install -r analysis/requirements.txt
```

Chạy các script **theo đúng thứ tự**:

```powershell
python analysis/clean.py
python analysis/features.py
python analysis/pca.py
python analysis/kmeans.py --k 3
python analysis/export_json.py --k 3
python analysis/train_model.py
python web/backend/scripts/build_db.py
```

### 📤 Các đầu ra chính

| Script           | Đầu ra                                                                                         |
| :--------------- | :--------------------------------------------------------------------------------------------- |
| `clean.py`       | `data/clean_data.csv`, log tại `analysis/output/clean_log.txt`                                 |
| `features.py`    | `analysis/output/features_scaled.csv`                                                          |
| `pca.py`         | Các file PCA trong `analysis/output/`                                                          |
| `kmeans.py`      | `data/clustered_data.csv` và profile/chỉ số cụm trong `analysis/output/`                       |
| `export_json.py` | `summary.json`, `clusters.json`, `breakdown.json` và ảnh PCA trong `web/frontend/public/data/` |
| `train_model.py` | Mô hình dự đoán tại `web/backend/models/cluster_model.json`                                    |
| `build_db.py`    | Database SQLite tại `web/backend/data/courses.db`                                              |

> [!IMPORTANT]
> Pipeline mặc định của ứng dụng được cấu hình cho **K = 3**. Sau khi tạo lại dữ liệu/mô hình, hãy **khởi động lại backend** để nạp mô hình mới. Nếu đổi K, cần đồng bộ tên và mô tả cụm trong `analysis/cluster_meta.json`.

---

## 🕸️ Thu thập dữ liệu Udemy

> [!TIP]
> Việc thu thập chạy trong **Console của trình duyệt**, không cần Selenium hay Playwright.

1. Mở trang kết quả tìm kiếm Udemy cho một chủ đề.
2. Mở DevTools bằng `F12`, chọn **Console**.
3. Trong `scripts/collect_data.js`, đặt `TOPIC` thành một trong các giá trị `python`, `web`, `english`, `design`, `business`. Chạy script trên từng trang kết quả cần thu thập.
4. Chạy `scripts/export_csv.js` để tải CSV, rồi lưu thành `data/raw_data.csv`.
5. Chạy lại pipeline phân tích ở trên.

> [!WARNING]
> Script đọc thông tin hiển thị công khai trên các thẻ khóa học. Giao diện Udemy có thể thay đổi, vì vậy dữ liệu thu thập và kết quả phân cụm có thể khác snapshot hiện tại.

---

## 🧯 Xử lý lỗi thường gặp

| ❌ Triệu chứng                            | ✅ Cách khắc phục                                                                                                               |
| :---------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| **Không cài được frontend**               | Kiểm tra Node.js đáp ứng phiên bản tối thiểu nêu trên, sau đó chạy lại `npm ci` trong `web/frontend/`.                          |
| **Các trang khóa học/dự đoán báo lỗi**    | Kiểm tra backend đang chạy ở cổng 8000; nếu database chưa có, chạy `python web/backend/scripts/build_db.py`.                    |
| **Frontend không hiện số liệu tổng quan** | Kiểm tra các JSON trong `web/frontend/public/data/`; nếu thiếu, chạy lại pipeline đến `analysis/export_json.py`.                |
| **API dự đoán không tải được mô hình**    | Kiểm tra `web/backend/models/cluster_model.json` tồn tại; nếu chưa có, chạy `analysis/train_model.py`.                          |
| **Thiếu module Python**                   | Kích hoạt `.venv` rồi cài đúng requirements (`web/backend/requirements.txt` cho API, `analysis/requirements.txt` cho pipeline). |

<div align="center">

---

_Chúc bạn chạy dự án thành công! 🎉_

</div>
