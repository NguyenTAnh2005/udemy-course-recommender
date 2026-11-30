<div align="center">

# 🎓 Phân cụm khóa học trực tuyến

### Giúp người học chọn khóa phù hợp

**Bài tập môn Khoa học dữ liệu và ứng dụng**
Đại học Bình Dương · Học kỳ 1 · Năm học 2026–2027

![Python](https://img.shields.io/badge/Python-3.12%2B-3776AB?logo=python&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-KMeans-F7931E?logo=scikitlearn&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-REST%20API-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-Dashboard-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Build-646CFF?logo=vite&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?logo=sqlite&logoColor=white)

</div>

---

## 👥 Thành viên nhóm

| Vai trò            | Họ và tên       |    MSSV    |
| :----------------- | :-------------- | :--------: |
| 🧑‍💼 **Trưởng nhóm** | Nguyễn Tuấn Anh | `23050118` |
| 💻 Thành viên      | Lê Ngọc Sang    | `23050084` |

---

## 📑 Mục lục

- [Giới thiệu](#-giới-thiệu)
- [Quy trình và chức năng](#️-quy-trình-và-chức-năng)
- [Đặc trưng K-means](#-đặc-trưng-k-means)
- [Kết quả của dữ liệu hiện có](#-kết-quả-của-dữ-liệu-hiện-có)
- [Cấu trúc chính](#️-cấu-trúc-chính)
- [Công nghệ](#️-công-nghệ)
- [Tài liệu](#-tài-liệu)

---

## 🌟 Giới thiệu

> Người học thường phải so sánh nhiều khóa học có thời lượng, giá niêm yết, mức giảm giá và số lượt đánh giá rất khác nhau.

Dự án dùng **K-means** để nhóm các khóa có đặc điểm tương tự, sau đó trình bày kết quả trên dashboard để người học khám phá từng nhóm và tìm khóa phù hợp.

Dự án khảo sát các khóa học Udemy thuộc năm chủ đề: **Python**, **lập trình web**, **tiếng Anh**, **thiết kế đồ họa** và **kinh doanh**.

> [!NOTE]
> Dự án chỉ phân tích thông tin công khai hiển thị trên Udemy; các cụm mô tả **đặc điểm dữ liệu**, **không phải đánh giá chất lượng** khóa học.

---

## ⚙️ Quy trình và chức năng

|  #  | Giai đoạn                       | Công cụ                                                | Nội dung                                                                                                                                                      |
| :-: | :------------------------------ | :----------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|  1  | 🕷️ **Thu thập**                 | `scripts/collect_data.js`<br>`scripts/export_csv.js`   | Gom thông tin từ các thẻ khóa học trên trang Udemy, lưu tạm trong `localStorage`; sau đó xuất CSV.                                                            |
|  2  | 🧹 **Làm sạch**                 | `analysis/clean.py`                                    | Loại URL trùng, khóa miễn phí, dòng thiếu đặc trưng hoặc dữ liệu bất thường.                                                                                  |
|  3  | 🧮 **Chuẩn bị đặc trưng**       | `analysis/features.py`                                 | Áp dụng `log1p` cho các thuộc tính lệch, đặt sàn cho rating và chuẩn hóa bằng `StandardScaler`.                                                               |
|  4  | 📊 **Phân tích**                | `analysis/pca.py`<br>`analysis/kmeans.py`              | Tạo dữ liệu PCA để trực quan hóa; đánh giá các giá trị K và tạo nhãn cụm. Cấu hình hiện tại dùng **K = 3**.                                                   |
|  5  | 📤 **Cấp dữ liệu cho ứng dụng** | `analysis/export_json.py`<br>`analysis/train_model.py` | Xuất dữ liệu dashboard và mô hình gán cụm cho API.                                                                                                            |
|  6  | 🌐 **Ứng dụng web**             | React/Vite · FastAPI · SQLite                          | React/Vite hiển thị tổng quan, hồ sơ cụm, phân bố và danh sách khóa; FastAPI cung cấp API lọc khóa học và dự đoán cụm; danh sách khóa được phục vụ từ SQLite. |

---

## 🎯 Đặc trưng K-means

K-means sử dụng **sáu đặc trưng**:

| Đặc trưng                                                                  | Vai trò                                                               |
| :------------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| `price_list`, `rating`, `num_ratings`, `hours`, `lectures`, `discount_pct` | 🎯 **Dùng để tạo cụm**                                                |
| `price_now`, `levels`, `topic`                                             | 🏷️ Giữ để mô tả, lọc và phân tích kết quả — **không** dùng để tạo cụm |

---

## 📈 Kết quả của dữ liệu hiện có

| Chỉ số               |                           Giá trị |
| :------------------- | --------------------------------: |
| Số dòng thô          |                        **10.589** |
| Số dòng sau làm sạch |                         **8.072** |
| Số cụm (K)           |                             **3** |
| Kích thước các cụm   | **4.244** · **2.579** · **1.249** |
| Silhouette (K = 3)   |                       ~**0,2746** |
| Silhouette (K = 2)   |                       ~**0,4186** |

> [!TIP]
> K = 2 có silhouette cao hơn (khoảng **0,4186**), nhưng K = 3 được giữ để phân biệt thêm **nhóm khóa ngắn**, **nhóm khóa dài** và **nhóm có giá niêm yết/lượt đánh giá cao**.

> [!WARNING]
> Đây là kết quả của dữ liệu hiện có; thu thập dữ liệu mới hoặc chạy lại phân tích có thể làm thay đổi các con số.

---

## 🗂️ Cấu trúc chính

```text
code/
├── analysis/          Làm sạch, chuẩn hóa, PCA, K-means và xuất dữ liệu/mô hình
├── data/              CSV thô, sạch và đã gán cụm
├── docs/              Tài liệu dự án
├── scripts/           Script thu thập và xuất CSV từ trình duyệt
└── web/
    ├── backend/       FastAPI, SQLite và mô hình phân cụm
    └── frontend/      Dashboard React + Vite
```

---

## 🛠️ Công nghệ

| Lớp                     | Công nghệ sử dụng                                   |
| :---------------------- | :-------------------------------------------------- |
| 🕷️ **Thu thập dữ liệu** | JavaScript chạy trong DevTools của trình duyệt      |
| 📊 **Phân tích**        | Python · pandas · NumPy · scikit-learn · matplotlib |
| ⚙️ **Backend**          | FastAPI · SQLite                                    |
| 🎨 **Frontend**         | React · Vite · Recharts                             |

---

## 📚 Tài liệu

👉 Xem yêu cầu môi trường, cách chạy dashboard và cách chạy lại pipeline trong
**[Hướng dẫn chạy dự án](Huong-dan-chay-du-an.md)**.

<div align="center">

---

_Khoa học dữ liệu và ứng dụng · Đại học Bình Dương · 2026–2027_

</div>
