## `features.py` đang làm gì và vì sao

K-means chia các khóa học thành nhóm dựa trên **khoảng cách** giữa chúng. Vì vậy các cột phải có độ lớn tương đương nhau, nếu không cột có số lớn sẽ lấn át cột có số nhỏ. Ví dụ `price_list` đo bằng hàng trăm nghìn còn `rating` chỉ từ 1 đến 5. Nếu để nguyên, K-means gần như chỉ nhìn vào giá và bỏ qua rating.

Code xử lý bằng hai bước:

1. **`log1p`** áp dụng cho `price_list`, `num_ratings`, `hours`, `lectures`. Các cột này có vài khóa rất lớn (ví dụ `num_ratings` lên tới 568.141 trong khi trung vị chỉ 62). Log "nén" các số lớn lại để vài khóa nổi tiếng không kéo lệch tất cả.
2. **`StandardScaler`** đưa mọi cột về cùng thang đo: trung bình bằng 0, độ lệch chuẩn bằng 1. Con số kết quả gọi là **z-score**, cho biết một khóa cách mức trung bình bao nhiêu "bước". Ví dụ z = -3 nghĩa là thấp hơn trung bình 3 bước, rất hiếm gặp.

Bảng kết quả cho thấy bước này chạy đúng: mean ≈ 0 và std = 1 ở cả 6 cột.

## Vấn đề: `rating` có điểm quá xa

Cột `rating` có min z = **-8.80**, nghĩa là có khóa cách trung bình tới gần 9 bước, rất bất thường. Mình đã kiểm tra thì thấy:

- Có 100 khóa (1.2%) có rating ≤ 3.2 và 11 khóa có rating đúng 1.0.
- Hầu hết các khóa này chỉ có **1–13 lượt đánh giá** (trung vị 4.5 lượt, trong khi cả bộ dữ liệu là 62).
- Một khóa rating 1.0 mà chỉ có 1 người đánh giá thì chưa chắc khóa đó tệ. Có thể chỉ một người không hài lòng vào chấm.

Điều này làm hỏng K-means vì thuật toán rất nhạy với điểm quá xa. Nó có thể lập hẳn một cụm cho vài chục khóa "rating 1–3 sao ít người đánh giá", trong khi cụm đó không có ý nghĩa thực tế và làm các cụm còn lại kém tách bạch.

**Cách xử lý:** đặt sàn cho rating, tức khóa nào rating dưới 3.2 thì coi như bằng 3.2 (kỹ thuật này gọi là _clip_ hoặc _winsorize_). Cách này:

- Không xóa dòng nào, vẫn giữ 8072 dòng đúng như quyết định của nhóm.
- Chỉ ảnh hưởng 100 dòng (1.2%).
- Dễ giải thích trong báo cáo: "rating dưới 3.2 được gộp về 3.2 để giảm ảnh hưởng của các đánh giá ít lượt".

## Không phải vấn đề: `discount_pct` = 0%

Có 226 khóa giảm 0% nên z = -3.6, nhìn qua tưởng là lỗi, nhưng đó là **dữ liệu thật**. Đây là các khóa không có khuyến mãi lúc Anh cào. Phần lớn dữ liệu giảm khoảng 50% nên nhóm 0% nằm xa là chuyện tự nhiên. Cứ **giữ nguyên**, và khi viết báo cáo chỉ cần ghi chú đây là khóa không giảm giá.

Sau khi chạy lại, cột rating phải có min khoảng **-3** thay vì -8.80, còn mean vẫn ≈ 0 và std = 1. Nếu đúng như vậy là bước chuẩn bị dữ liệu đã xong, Anh chuyển sang chạy K-means.
