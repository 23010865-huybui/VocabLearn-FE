# VocabLearn · Sprint 1

Phác thảo đề xuất với dữ liệu minh họa. Xem ERD và bảng đối chiếu đầy đủ trong SPRINT-1.md của repo backend.

## Luồng sử dụng đề xuất

Các ảnh là bản thiết kế tĩnh dùng dữ liệu mẫu. Thanh điều hướng minh họa các điểm đến theo vai trò. Chỉ hiển thị mục được phép sau khi xác thực.

```mermaid
flowchart TD
    A[01 Tài khoản] --> B{Vai trò}
    B -->|Người học mới| C[02 Thiết lập]
    B -->|Đã thiết lập| D[03 Kho từ]
    C --> D
    D --> E[04 Flashcard]
    D <--> F[08 Sổ tay]
    E --> G[05 Luyện tập]
    G --> H{Đã nhận kết quả?}
    H -->|Chưa| I[Gửi lại cùng mã lượt]
    I --> H
    H -->|Rồi| J[06 Kết quả]
    J --> K[07 Lịch ôn]
    K -->|Đến hạn| G
    J --> L[09 Tiến độ]
    B -->|Quản trị| M[13 Tổng quan]
    M --> N[10 Tài khoản]
    M --> O[11 Nội dung]
    O --> P[12 Câu hỏi]
```

## Phác thảo màn hình

Luồng chính đi từ 01 → 02 → 03 → 04 → 05 → 06 → 07. Trên điện thoại xếp các vùng theo một cột và giữ nút chính ngay sau nội dung.

### 01 · Tài khoản (FR-01)

![Tài khoản (FR-01)](docs/wireframes/01.png)

```text
│ Đăng nhập   /   Đăng ký
│ Email [             ]   Mật khẩu [       ]
│ [Đăng nhập]   [Đổi mật khẩu]
│ Báo sai thông tin hoặc thời gian chờ
```

### 02 · Thiết lập học (FR-02)

![Thiết lập học (FR-02)](docs/wireframes/02.png)

```text
│ Trình độ [B1 ▾]    Mục tiêu [5] từ/ngày
│ Chủ đề [✓ Du lịch]  [  Công việc]
│ [Lưu và xem bài gợi ý]
│ Giữ lựa chọn khi mở lại
```

### 03 · Kho từ và chọn bài (FR-03, 04)

![Kho từ và chọn bài (FR-03, 04)](docs/wireframes/03.png)

```text
│ [Tìm từ hoặc nghĩa]  [Du lịch ▾] [B1 ▾]
│ airport /ˈeəpɔːt/ · danh từ · sân bay
│ At the airport · Ở sân bay
│ [Lưu]  [Học bài Sân bay]   1 / 4
│ Không có kết quả → [Xóa bộ lọc]
```

### 04 · Flashcard (FR-04, đề xuất 13–14)

![Flashcard (FR-04, đề xuất 13–14)](docs/wireframes/04.png)

```text
│ Sân bay                         4 / 10
│               airport   [Nghe]
│ [Lật thẻ] → sân bay và ví dụ
│ [Chưa nhớ]  [Đã nhớ]  [Luyện tập]
│ Không hỗ trợ âm thanh → vẫn chuyển thẻ
```

### 05 · Luyện tập (FR-05, đề xuất 15)

![Luyện tập (FR-05, đề xuất 15)](docs/wireframes/05.png)

```text
│ Câu 1 / 4      airport nghĩa là gì?
│ ○ Sân bay         ○ Nhà ga
│ [Tiếp theo]               [Nộp bài]
│ Chưa nhận xác nhận → [Gửi lại]
```

### 06 · Kết quả và lịch sử (FR-05, đề xuất 16)

![Kết quả và lịch sử (FR-05, đề xuất 16)](docs/wireframes/06.png)

```text
│ Sân bay     3 / 4 đúng      75%
│ Câu 2 · Đã chọn bus → Đáp án train
│ [Luyện lại lỗi]   [Xem lịch ôn]
│ Lịch sử [Ngày ▾] [Bài ▾]
```

### 07 · Ôn hôm nay (FR-07)

![Ôn hôm nay (FR-07)](docs/wireframes/07.png)

```text
│ 2 từ đến hạn     1 quá hạn
│ 01  train      Hôm qua
│ 02  gate       Hôm nay
│ [Bắt đầu ôn] hoặc xem hạn kế tiếp
```

### 08 · Sổ tay (FR-06)

![Sổ tay (FR-06)](docs/wireframes/08.png)

```text
│ [Tìm trong từ đã lưu]
│ airport · sân bay        [Bỏ lưu]
│ [Xem ví dụ]   [Về kho từ]
```

### 09 · Tiến độ (FR-08)

![Tiến độ (FR-08)](docs/wireframes/09.png)

```text
│ Hôm nay 3 / 5 từ mới    Đúng 75%
│ 12 từ đã học · 10 đang nhớ · 2 thành thạo
│ [7 ngày ▾]    [Ôn 2 từ đến hạn]
```

### 10 · Quản lý tài khoản (FR-09)

![Quản lý tài khoản (FR-09)](docs/wireframes/10.png)

```text
│ [Tìm email] [Trạng thái ▾]
│ Học viên A    Hoạt động    [Khóa]
│ [Xác nhận] hoặc [Hủy]     [Mở khóa]
```

### 11 · Quản lý nội dung (FR-10)

![Quản lý nội dung (FR-10)](docs/wireframes/11.png)

```text
│ Chủ đề / Trình độ / Từ / Bài học
│ Sân bay    [Gắn từ] [Sửa] [Ẩn]
│ [Thêm mới]     [Lưu]     Báo trùng
```

### 12 · Soạn câu hỏi (FR-11)

![Soạn câu hỏi (FR-11)](docs/wireframes/12.png)

```text
│ Bài [Sân bay]  Từ [airport]  Loại [▾]
│ Câu hỏi [       ]   Đúng [       ]
│ Nhiễu [         ]   [Thêm lựa chọn]
│ [Ẩn]  [Xuất bản] khi đủ đáp án
```

### 13 · Tổng quan quản trị (FR-12)

![Tổng quan quản trị (FR-12)](docs/wireframes/13.png)

```text
│ 2 tài khoản     3 từ     1 bài
│ 4 phiên hoàn tất
│ [Quản lý tài khoản]  [Nội dung]
```
