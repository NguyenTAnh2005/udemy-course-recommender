## Bước 4 – Thiết kế API tìm kiếm

**`GET /api/courses`**

| Tham số                  | Ý nghĩa                                                                           |
| ------------------------ | --------------------------------------------------------------------------------- |
| `q`                      | tìm theo tên khóa                                                                 |
| `cluster`                | lọc cụm, cho phép nhiều giá trị                                                   |
| `topic`                  | lọc chủ đề, cho phép nhiều giá trị                                                |
| `level`                  | lọc level                                                                         |
| `min_price`, `max_price` | khoảng giá bán (`price_now`)                                                      |
| `min_rating`             | rating tối thiểu                                                                  |
| `min_ratings`            | số đánh giá tối thiểu                                                             |
| `sort`                   | whitelist: `num_ratings`, `rating`, `price_now`, `hours`, `discount_pct`, `title` |
| `order`                  | `asc` hoặc `desc`                                                                 |
| `page`, `page_size`      | phân trang (mặc định 20, tối đa 100)                                              |

Response:

```json
{ "total": 1234, "page": 1, "page_size": 20, "items": [ ... ] }
```

Hai điểm cần chú ý:

- **`sort` phải kiểm tra bằng whitelist**, vì tên cột không thể tham số hóa được.
- Câu `COUNT(*)` dùng cùng mệnh đề `WHERE` với câu lấy dữ liệu, để `total` luôn khớp.

**`GET /api/courses/filters`**: trả về danh sách topic, level, cụm, và min/max giá. Frontend dùng để dựng ô lọc mà không phải hard-code. Endpoint này gọi một lần khi mở trang.

Tùy chọn thêm sau: `GET /api/courses/{id}` nếu cần trang chi tiết.

## Bước 5 – Chạy và kiểm thử backend

- Chạy: `uvicorn app.main:app --reload --port 8000`.
- Mở `/docs` (Swagger tự sinh) để thử từng tham số.
- Thử các ca biên: không lọc gì, lọc ra 0 kết quả, `page` vượt quá số trang, `sort` sai tên cột (phải trả lỗi 422 chứ không lỗi SQL).
- Kiểm tra `total` với pandas: đếm cùng điều kiện trên CSV, hai số phải bằng nhau.

## Bước 6 – Nối frontend

- Vite proxy: trong `vite.config.js` thêm `server.proxy` cho `/api` → `http://localhost:8000` để khỏi lo CORS lúc dev.
- Viết `hooks/useCourses.js` (hoặc `lib/api.js`): nhận object bộ lọc, gọi API, trả `{items, total, loading, error}`.
- Sửa `CourseTable.jsx`:
  - Bỏ lọc/sắp xếp/phân trang phía client (`useMemo`, `slice`), thay bằng gọi API.
  - Thay `<select>` chủ đề và cụm bằng dữ liệu từ `/api/courses/filters`.
  - Thêm ô lọc giá, rating, level.
  - **Debounce 300ms** cho ô tìm kiếm, để không gọi API mỗi phím gõ.
  - Khi đổi bộ lọc hoặc sort thì reset `page` về 0 (logic `reset` hiện tại đã có sẵn).
  - Hủy request cũ bằng `AbortController` để kết quả cũ không đè kết quả mới.
- `useData.js`: bỏ `points` và `courses` khỏi `FILES`.
- `App.jsx`: chỉ truyền `clusters` và `topics` cho `CourseTable`, không truyền `courses` và `points` nữa.

## Bước 7 – Dọn dẹp và tài liệu

- Cập nhật `Huong-dan-chay-du-an.md`: thứ tự chạy là phân tích → `export_json.py` → `build_db.py` → chạy backend → chạy frontend.
- Thêm 2 lệnh vào README, ví dụ: `python backend/scripts/build_db.py`, `uvicorn ...`.
- Ghi vào README rằng dashboard giờ cần backend chạy để dùng bảng tra cứu, vì thầy hoặc bạn mở project sẽ cần biết.

## Thứ tự gợi ý

1. Bước 0 + 1 (frontend chạy lại bình thường với JSON mới và ảnh PCA)
2. Bước 2 → 5 (backend chạy độc lập, test bằng `/docs`)
3. Bước 6 (nối lại)
4. Bước 7
