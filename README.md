# Ứng dụng phân cụm khóa học trực tuyến để hỗ trợ người học chọn đúng khóa

Bài tập kỹ năng – môn **Khoa học dữ liệu và ứng dụng** – Đại học Bình Dương (HK1 2026–2027).
Lĩnh vực được giao: **Giáo dục**.

## Thành viên

| Vai trò     | Họ tên          | MSSV     |
| ----------- | --------------- | -------- |
| Trưởng nhóm | Nguyễn Tuấn Anh | 23050118 |
| Thành viên  | Lê Ngọc Sang    | 23050084 |

## 1. Giới thiệu

Với một chủ đề như Python, người học có thể gặp hàng nghìn khóa học: giá từ miễn phí đến vài triệu đồng, thời lượng từ vài chục phút đến hàng chục giờ, số lượt đánh giá từ vài người đến hàng trăm nghìn. Người học thường chỉ nhìn vào điểm sao hoặc nhãn Bestseller nên khó biết trên thị trường có những loại khóa nào và mỗi loại phù hợp với ai.

Dự án thu thập thông tin **công khai** của các khóa học trên Udemy (giá gốc, tỷ lệ giảm giá, điểm đánh giá, số lượt đánh giá, thời lượng, số bài giảng), sau đó dùng thuật toán **K-means** (học không giám sát) để tự gom các khóa có đặc điểm giống nhau thành từng cụm. Kết quả được trực quan hóa trên một **dashboard web** (React).

> Dự án chỉ mô tả các nhóm khóa học theo thông tin hiển thị công khai, **không đánh giá chất lượng** từng khóa.

## 2. Mục đích

- Nhận diện các nhóm khóa học đang tồn tại và mô tả mỗi nhóm bằng đặc điểm trung bình (giá, mức giảm giá, số lượt đánh giá, thời lượng, số bài giảng).
- Giúp người học chọn đúng nhóm khóa: nhóm nào phù hợp để làm quen, nhóm nào chuyên sâu, nhóm nào có nhiều người học kiểm chứng, thay vì chọn theo cảm tính.

## 3. Quy trình thực hiện

```
Thu thập (JS console) → Làm sạch → K-means → Phân tích level/giá → Xuất JSON → Dashboard React
   scripts/              clean.py    kmeans.py   level_price.py     export_json.py   web/frontend
                                                                    export_point.py
```

1. **Thu thập dữ liệu:** chạy 2 script JS trong DevTools (F12) của trình duyệt trên trang kết quả tìm kiếm Udemy: `collect_data.js` gom các thẻ khóa học theo từng chủ đề, `export_csv.js` xuất ra CSV. Thu thập 5 chủ đề: Python, Lập trình web, Tiếng Anh, Thiết kế đồ họa, Kinh doanh.
2. **Làm sạch** (`analysis/clean.py`): loại trùng URL, loại khóa miễn phí, loại dòng thiếu thuộc tính đưa vào K-means, kiểm tra dòng bất thường.
3. **Phân cụm** (`analysis/kmeans.py`): biến đổi `log1p` cho các thuộc tính lệch mạnh, chuẩn hóa `StandardScaler`, quét K từ 2 đến 10 (elbow + silhouette) rồi chạy K-means với **K = 3** (mặc định, có thể đổi bằng `--k`).
4. **Phân tích bổ sung** (`analysis/level_price.py`): phân bố trình độ (level) và giá hiện tại theo cụm.
5. **Xuất JSON** (`analysis/export_json.py`, `analysis/export_point.py`): tạo các file JSON phục vụ dashboard (thống kê, hồ sơ cụm, bảng chéo, danh sách khóa, tọa độ PCA 2D).
6. **Dashboard** (`web/frontend`): React + Vite hiển thị kết quả.

## 4. Dữ liệu

### Thuộc tính đưa vào K-means (6 thuộc tính)

| Thuộc tính     | Ý nghĩa                                                          |
| -------------- | ---------------------------------------------------------------- |
| `price_list`   | Giá gốc (VND)                                                    |
| `rating`       | Điểm đánh giá trung bình (thang 5)                               |
| `num_ratings`  | Số lượt đánh giá                                                 |
| `hours`        | Tổng thời lượng video (giờ)                                      |
| `lectures`     | Số bài giảng                                                     |
| `discount_pct` | Tỷ lệ giảm giá (%) = (price_list − price_now) / price_list × 100 |

### Thuộc tính mô tả (không đưa vào K-means)

- `price_now`: giá hiện tại
- `levels`: trình độ (All Levels, Beginner, Intermediate, Expert)
- `topic`: chủ đề tìm kiếm
- `url`, `title`, `collected`, `price_now_raw`, `price_list_raw`: định danh, nguồn và chuỗi gốc để đối chiếu khi làm sạch

### Quy mô dữ liệu

| Giai đoạn                            | Số dòng |
| ------------------------------------ | ------- |
| Dữ liệu thô (`data/raw_data.csv`)    | 1602    |
| Sau làm sạch (`data/clean_data.csv`) | 1473    |

Dữ liệu sau làm sạch gồm: Python 310, Tiếng Anh 304, Lập trình web 294, Thiết kế đồ họa 284, Kinh doanh 281.
Làm sạch đã loại 52 khóa miễn phí và 77 dòng thiếu thuộc tính K-means; không có URL trùng.

## 5. Kết quả chính

Chọn **K = 3** (silhouette = 0.3153). Quét K cho kết quả silhouette: K = 2 là 0.3988, K = 3 là 0.3153, K = 4 là 0.2980. K = 2 có silhouette cao nhất nhưng chỉ tách được nhóm "giá gốc cao, giảm giá sâu" khỏi phần còn lại; K = 3 tách thêm được khóa ngắn và khóa dài nên dễ diễn giải hơn, đồng thời silhouette cao hơn K = 4.

Giá trị **trung vị** của từng cụm:

| Cụm | Số khóa | Giá gốc (VND) | Số đánh giá | Giờ học | Số bài giảng | Rating | Giảm giá | Đặc điểm nổi bật                                                    |
| --- | ------- | ------------- | ----------- | ------- | ------------ | ------ | -------- | ------------------------------------------------------------------- |
| 0   | 655     | 399.000       | 65          | 2.5     | 28           | 4.5    | ~38%     | Khóa ngắn, ít bài giảng, ít lượt đánh giá, nhiều khóa Beginner      |
| 1   | 432     | 399.000       | 139         | 14.25   | ~120         | 4.5    | ~38%     | Khóa dài, nhiều bài giảng                                           |
| 2   | 386     | 1.419.000     | 2316        | 12      | 104          | 4.6    | ~81%     | Giá gốc cao, giảm giá sâu, rất nhiều lượt đánh giá, rating cao nhất |

Theo chủ đề: Business, Thiết kế đồ họa và Tiếng Anh chiếm phần lớn cụm 0 (khoảng 76%); Python và Lập trình web nghiêng về cụm 1 (khoảng 63%); cụm 2 gồm nhiều chủ đề, nhiều nhất là Python, Tiếng Anh và Thiết kế đồ họa.

Lưu ý khi đọc kết quả:

- **Giá hiện tại (`price_now`) của ba cụm gần như bằng nhau** (trung vị khoảng 249.000–259.000 VND). Cụm 2 có giá gốc cao do Udemy niêm yết cao rồi giảm sâu, nên không thể nói cụm 2 "đắt hơn" về giá thực trả.
- Cụm 0 và cụm 1 giống nhau về giá và mức giảm giá; hai cụm tách nhau chủ yếu nhờ thời lượng, số bài giảng và số lượt đánh giá.
- Trình độ `Expert` chỉ có 20 khóa trong 1473 khóa, nên không dùng để rút kết luận theo cụm.

Các kết quả này chỉ mang tính tham khảo cho người học, không phải đánh giá chất lượng khóa học.

## 6. Cấu trúc thư mục

```
CODE
├── analysis/      Mã tiền xử lý, K-means, phân tích, xuất JSON (+ output/ chứa CSV và hình)
├── data/          Dữ liệu: raw, clean, clustered (và bản backup raw)
├── docs/          Tài liệu, kế hoạch thực hiện
├── scripts/       Script JS cào dữ liệu (chạy trong DevTools)
├── web/frontend/  Dashboard React + Vite (public/data chứa các file JSON)
├── README.md
└── Huong-dan-chay-du-an.md
```

## 7. Công nghệ

- **Thu thập:** JavaScript chạy trong DevTools của trình duyệt
- **Phân tích:** Python (pandas, scikit-learn, matplotlib)
- **Dashboard:** React, Vite

Hướng dẫn cài đặt và chạy xem tại [Huong-dan-chay-du-an.md](Huong-dan-chay-du-an.md).
