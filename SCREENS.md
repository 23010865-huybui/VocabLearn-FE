# VocabLearn · Sprint 1

Phác thảo đề xuất với dữ liệu minh họa. Xem ERD và bảng đối chiếu đầy đủ trong SPRINT-1.md của repo backend.

**25 bản phác thảo và 2 bảng minh họa bổ sung.** Mã 01–13 là màn hình chính, 14–25 mở rộng các luồng. Các biến thể có thể là hộp thoại hoặc trạng thái của cùng một trang. FR-13–16 chờ duyệt.

[Điện thoại](#mobile) · [Trạng thái](#states) · [Luồng bổ sung](#more)

[Xem hồ sơ trực quan, gồm ERD và 25 phác thảo](sprint-1.html). Tải tệp HTML rồi mở bằng trình duyệt để xem ngoại tuyến.

## Luồng sử dụng đề xuất

Các ảnh là bản thiết kế tĩnh dùng dữ liệu mẫu. Thanh điều hướng minh họa các điểm đến theo vai trò. Chỉ hiển thị mục được phép sau khi xác thực.

```mermaid
flowchart TD
    A[01 Tài khoản] --> B{Vai trò}
    B -->|Người học mới| C[02 Thiết lập]
    A --> X[23 Quên mật khẩu]
    X -->|Liên kết một lần| Y[24 Đặt lại mật khẩu]
    Y --> A
    E --> Z[25 Hoàn thành]
    Z -->|Học lại| E
    A --> R[14 Đăng ký]
    R -->|Thành công| C
    B -->|Đã thiết lập| T[16 Tổng quan]
    T --> U[15 Đổi mật khẩu]
    T --> D[03 Kho từ]
    T --> K
    T --> L
    C --> T
    D --> E[04 Flashcard]
    D <--> F[08 Sổ tay]
    E --> G[05 Luyện tập]
    G -->|Các dạng 05 và 17–20| H{Đã nhận kết quả?}
    H -->|Chưa| I[Gửi lại cùng mã lượt]
    I --> H
    H -->|Rồi| J[06 Kết quả]
    J --> V[22 Xem lại bài làm]
    J --> K[07 Lịch ôn]
    K -->|Đến hạn| G
    J --> L[09 Tiến độ]
    B -->|Quản trị| M[13 Tổng quan]
    M --> N[10 Tài khoản]
    M --> O[11 Nội dung]
    O --> W[21 Sửa từ]
    O --> P[12 Câu hỏi]
```

## Phác thảo màn hình

Luồng chính đi từ 01 → 02 → 16 → 03 → 04 → 05 → 06 → 07. Trên điện thoại xếp các vùng theo một cột và giữ nút chính ngay sau nội dung.

### 01 · Tài khoản (FR-01)

![Tài khoản (FR-01)](docs/wireframes/01.png)

```text
│ Đăng nhập   /   Đăng ký
│ Email [             ]   Mật khẩu [       ]
│ [Đăng nhập]   [Tạo tài khoản]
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

Chọn nhiều chủ đề. Nếu mục tiêu không phải số nguyên dương, giữ dữ liệu đã nhập và báo lỗi cạnh trường.

### 03 · Kho từ và chọn bài (FR-03, 04)

![Kho từ và chọn bài (FR-03, 04)](docs/wireframes/03.png)

```text
│ [Tìm từ hoặc nghĩa]  [Du lịch ▾] [B1 ▾]
│ airport /ˈeəpɔːt/ · danh từ · sân bay
│ At the airport · Ở sân bay
│ [Lưu]  [Học bài Sân bay]   1 / 1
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

Màu nền chỉ đánh dấu lựa chọn hiện tại. Chỉ công bố kết quả sau khi nộp. Khi chưa có câu trả lời, vô hiệu hóa nút nộp.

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

Khi bỏ lưu, xác nhận trước khi xóa liên kết. Giữ lịch sử. Nếu nhiều kết quả, phân trang theo thời điểm lưu mới nhất rồi mã từ.

### 09 · Tiến độ (FR-08)

![Tiến độ (FR-08)](docs/wireframes/09.png)

```text
│ Hôm nay 3 / 5 từ mới    Đúng 75%
│ 12 từ đã học · 10 đang nhớ · 2 thành thạo
│ [7 ngày ▾]    [Ôn 2 từ đến hạn]
```

Ví dụ biểu đồ 7 ngày cho 12 từ mới, mỗi khối biểu diễn một từ. Khi chưa chấm câu nào, tỷ lệ đúng hiện “Chưa có dữ liệu”.

```text
24/12  ██   2
25/12  █    1
26/12  ███  3
27/12       0
28/12  ██   2
29/12  █    1
30/12  ███  3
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

Chọn tab Chủ đề, Trình độ, Từ hoặc Bài học → tìm và lọc → Thêm hoặc Sửa → kiểm tra trùng → Lưu. Khi ẩn, xác nhận tác động và giữ lịch sử. Bài học cho phép đổi thứ tự từ.

### 12 · Soạn câu hỏi (FR-11)

![Soạn câu hỏi (FR-11)](docs/wireframes/12.png)

```text
│ Bài [Sân bay]  Từ [airport]  Loại [▾]
│ Câu hỏi [       ]   Đúng [       ]
│ Nhiễu [         ]   [Thêm lựa chọn]
│ [Ẩn]  [Xuất bản] khi đủ đáp án
```

Chọn bài trước khi chọn từ. Đề xuất chỉ hiển thị thẻ thuộc bài, xóa lựa chọn cũ khi đổi bài và báo lỗi nếu thẻ không còn thuộc bài. Câu tổng hợp có thể chọn “Không gắn từ” và chỉ tính điểm. [Xem quy tắc lưu thẻ](MINH-CHUNG.md#lien-ket-the).

Chọn dạng câu trước khi nhập đáp án. Chặn xuất bản khi thiếu đáp án hoặc lựa chọn bị trùng. Có thể lưu nháp.

### 13 · Tổng quan quản trị (FR-12)

![Tổng quan quản trị (FR-12)](docs/wireframes/13.png)

```text
│ 2 tài khoản     3 từ     1 bài
│ 4 phiên hoàn tất
│ [Quản lý tài khoản]  [Nội dung]
```

Số tài khoản, từ và bài là tổng tại thời điểm xem. Nếu thêm bộ lọc ngày, chỉ lọc các phiên hoàn tất trong khoảng đã chọn. Chọn từng chỉ số để xem danh sách tương ứng.

<a id="more"></a>
## Luồng bổ sung

### 14 · Đăng ký · FR-01

Tên hiển thị hoặc email trùng → giữ dữ liệu và báo lỗi đúng trường. Tên khác hoa thường hoặc khoảng trắng thừa vẫn tính là trùng. Thành công → thiết lập học tập.

![Đăng ký · FR-01](docs/wireframes/14.png)

### 15 · Đổi mật khẩu · FR-01

Chỉ mở sau đăng nhập. Kiểm tra mật khẩu hiện tại và xác nhận mới. Thành công → thu hồi phiên và đăng nhập lại.

![Đổi mật khẩu · FR-01](docs/wireframes/15.png)

### 16 · Tổng quan · FR-02, 04, 07, 08

Tài khoản mới chọn bài đầu tiên. Nếu duyệt FR-13, khôi phục đúng thẻ của phiên dở.

![Tổng quan · FR-02, 04, 07, 08](docs/wireframes/16.png)

### 17 · Việt – Anh · FR-05

Chỉ chọn một đáp án. Cho đổi lựa chọn trước khi nộp.

![Việt – Anh · FR-05](docs/wireframes/17.png)

### 18 · Điền từ · FR-05

So khớp theo quy tắc chuẩn hóa của câu.

![Điền từ · FR-05](docs/wireframes/18.png)

### 19 · Nối từ · FR-05

Chọn lần lượt hai cột. Mỗi nghĩa chỉ dùng một lần, cho phép hủy cặp trước khi nộp.

![Nối từ · FR-05](docs/wireframes/19.png)

### 20 · Nghe và viết · FR-05

Nếu thiết bị không hỗ trợ âm thanh, thay bằng câu chữ trước khi bắt đầu.

![Nghe và viết · FR-05](docs/wireframes/20.png)

### 21 · Sửa từ · FR-10

Tách trường nhập ví dụ và bản dịch. Kiểm tra dữ liệu bắt buộc và trùng trước khi lưu.

![Sửa từ · FR-10](docs/wireframes/21.png)

### 22 · Lịch sử · đề xuất FR-16

Chỉ chủ tài khoản xem được. Lấy đáp án tại lúc nộp kể cả khi quản trị viên sửa câu.

![Lịch sử · đề xuất FR-16](docs/wireframes/22.png)

<a id="mobile"></a>
## Điện thoại · FR-04, 07

Từ trái sang phải là mặt trước, mặt sau và lúc không còn từ đến hạn. Chuyển thẻ lưu vị trí nếu FR-13 được duyệt. Trước khi lật, không hiển thị nghĩa.

![Ba trạng thái trên điện thoại](docs/wireframes/mobile.png)

<a id="states"></a>
## Trạng thái và ngoại lệ

![Chín trường hợp phản hồi](docs/wireframes/states.png)

Khi mất phản hồi, giữ câu trả lời trong trang và gửi lại cùng mã lượt nếu duyệt FR-15. Khi tài khoản bị khóa, dừng tải dữ liệu riêng. Với nội dung bị ẩn, thông báo không còn khả dụng và cho quay về danh sách.

## Khôi phục mật khẩu và kết thúc lượt học

Đăng nhập → Quên mật khẩu? → Email → Gửi liên kết → Thông báo chung. Mở liên kết → Mật khẩu mới và nhập lại → Lưu mật khẩu mới → Đăng nhập. Nếu hai trường khác nhau, giữ form và báo lỗi. Nếu liên kết hết hạn hoặc đã dùng, quay về đăng nhập để yêu cầu liên kết mới.

### 23 · Quên mật khẩu · FR-17

Yêu cầu liên kết dùng một lần. Phản hồi giống nhau cho mọi email.

![Quên mật khẩu](docs/wireframes/23.png)

### 24 · Đặt lại mật khẩu · FR-17

Nhập mật khẩu mới hai lần. Thành công thì thu hồi phiên cũ.

![Đặt lại mật khẩu](docs/wireframes/24.png)

### 25 · Hoàn thành bài học · FR-04, 07

Xem từ, nghĩa và ví dụ hoặc luyện lại cả bộ mà không đổi lịch.

![Hoàn thành bài học](docs/wireframes/25.png)
