# VocabLearn - Frontend

## Quản trị · feature/admin

Dùng nhánh feature/admin ở cả hai repo cho phiên bản này. Các hướng dẫn nhánh bên dưới mô tả từng mốc trước đây. Mở http://127.0.0.1:5173 và đăng nhập bằng tài khoản quản trị để mở tổng quan. Tài khoản người học vẫn vào bộ thẻ mẫu.

1. Tạo chủ đề và từ vựng, sau đó chọn từ theo thứ tự trong bài học.
2. Soạn câu hỏi trắc nghiệm cho bài, chọn đáp án đúng. Có thể sửa hoặc ẩn. Nếu câu đã có lịch sử, hãy ẩn và tạo câu mới.
3. Tìm người học theo tên, email hoặc trạng thái. Khóa tài khoản thu hồi các phiên đăng nhập. Mở khóa yêu cầu đăng nhập lại.
4. Thống kê đếm cả nội dung ẩn và chỉ tính phiên học có finished_at. Các lượt học thử không nằm trong chỉ số này. Việc đưa bài do Admin soạn vào giao diện học viên là phần tiếp theo.

## Sprint 1 · Ưu tiên chức năng đề xuất

[22 phác thảo theo mã chức năng](SCREENS.md)

1. Chốt ERD và quy tắc ôn. Hoàn thiện tài khoản, quyền và dữ liệu mẫu (FR-01, 09, 10).
2. Làm luồng chọn bài → lật thẻ → trả lời → chấm → xem lịch (FR-03, 04, 05, 07, 11). Bắt đầu bằng trắc nghiệm Anh–Việt, sau đó bổ sung các dạng còn lại.
3. Hoàn thiện thiết lập, sổ tay, thống kê cá nhân và quản trị (FR-02, 06, 08, 12). Kiểm tra luồng trên điện thoại.
4. Xin duyệt FR-13–16 trước khi triển khai. Để FR-17–18 sau phạm vi chính.


Xem [22 phác thảo, bản mobile và các trạng thái](SCREENS.md).

| Ưu tiên | Phạm vi và tiêu chí kiểm tra |
|---|---|
| P0 | FR-01, 09, 10 → 03, 04 → 11, 05, 07. Học viên chọn bài, làm bài và nhận lịch ôn riêng. |
| P1 | FR-02, 06, 08, 12. Lưu thiết lập, sổ tay và đối chiếu báo cáo với lịch sử. Vẫn thuộc phạm vi chính. |
| P2 | FR-13–16. Xin duyệt học tiếp, nhiều nghĩa, gửi lại và xem bài cũ. |
| P3 | FR-17–18. Khôi phục mật khẩu và nhập Excel nếu mở rộng. |

### Cách trình bày bản thiết kế

1. Mở SPRINT-1.md của BE, phân biệt ERD hiện tại và thiết kế đề xuất. Mở SCREENS.md của FE, đi qua 16 → 03 → 04 → 05 → 06 → 07.
2. Đối chiếu ca hai người học cùng từ và gửi lại một lượt. Ghi quyết định vào bảng trong docs/business-rules.md của BE.
3. Nếu chạy thử, đăng ký rồi lật một thẻ và tải lại. Bản demo dùng tự đánh giá để đổi lịch trong guest_reviews. Thiết kế chính thức dự kiến chỉ đổi lịch sau khi máy chủ chấm bài.

Nhánh tài liệu là feature/sprint1-design, phát triển từ feature/authentication. Lệnh clone bên dưới dùng sau khi nhánh tài liệu được đẩy lên GitHub. Nếu đã có hai repo local, mở nhánh hiện có bằng `git switch feature/sprint1-design`.

## 1. Giới thiệu dự án

Website hỗ trợ học và ghi nhớ từ vựng tiếng Anh thông qua
Flashcard, luyện tập tương tác và phương pháp lặp lại
ngắt quãng (Spaced Repetition).

## 2. Thông tin dự án

- Sinh viên thực hiện: Bùi Quang Huy
- Mã sinh viên: 23010865
- Đơn vị thực tập: Rikkei IOC
- Trường: Đại học Phenikaa

## Bản thử nghiệm Flashcard

Dùng Node.js 24 và chạy npm ci trong từng thư mục khi cài lần đầu.
Mở hai terminal và chạy npm run start:dev trong VocabLearn-BE và npm run dev trong VocabLearn-FE.
Mở địa chỉ Vite in ra. Vite chuyển tiếp /api đến http://127.0.0.1:3000.

Bộ mẫu có 6 từ. Sau khi xem nghĩa, chọn Đã nhớ hoặc Chưa nhớ.
Mức 0 là chưa nhớ. Trả lời đúng tăng một mức, tối đa 5.
Mức 1 đến 5 tương ứng với 1, 3, 7, 14 và 30 ngày.
Trả lời sai giảm một mức (tối thiểu 0), đưa thẻ về cuối hàng đợi và hẹn sau 24 giờ.
Lần luyện lại trước hạn chỉ xác nhận đã nhớ hoặc đưa thẻ về cuối hàng đợi.
Hệ thống ưu tiên thẻ quá hạn lâu nhất, sau đó đến thẻ mới và thẻ luyện lại.
Một phiên ôn của thẻ kết thúc khi luyện lại đúng hoặc đến hạn kế tiếp.

Tiến độ khách lưu trong guest_reviews, nhận diện bằng cookie trên trình duyệt.
Xóa cookie sẽ mất liên kết với tiến độ. Dữ liệu thử nghiệm chung cũ được giữ riêng.
React dùng Fetch API và CSS. Khi triển khai web cần cấu hình chuyển tiếp /api.

## 3. Công nghệ sử dụng

- ReactJS
- TypeScript
- Vite
- Oxlint
- npm

## 4. Chức năng dự kiến

- Đăng ký, đăng nhập và quản lý tài khoản.
- Tra cứu từ vựng theo chủ đề và trình độ.
- Học từ vựng bằng Flashcard.
- Nghe phát âm tiếng Anh.
- Luyện tập và kiểm tra từ vựng.
- Quản lý sổ tay từ vựng cá nhân.
- Ôn tập ngắt quãng.
- Thống kê tiến độ học tập.
- Giao diện quản trị hệ thống.

## 5. Hướng dẫn cài đặt và chạy dự án

### Yêu cầu môi trường

- Node.js 24.x
- npm
- Git

### Clone dự án

```bash
git clone -b feature/sprint1-design https://github.com/23010865-huybui/VocabLearn-FE.git
cd VocabLearn-FE
```

### Cài đặt thư viện

```bash
npm ci
```

### Khởi chạy dự án

```bash
npm run dev
```

Truy cập http://localhost:5173 hoặc địa chỉ hiển thị trong Terminal.

### Build dự án

```bash
npm run build
```

## 6. Cấu trúc thư mục

```text
VocabLearn-FE/
├── public/
├── SCREENS.md
├── docs/wireframes/
├── src/
│   ├── assets/
│   ├── Account.tsx
│   ├── api.ts
│   ├── App.tsx
│   ├── reviews.ts
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 7. Quy ước quản lý mã nguồn

- main: Nhánh mã nguồn ổn định.
- feature/ten-chuc-nang: Nhánh phát triển chức năng.
- fix/ten-chuc-nang: Nhánh sửa lỗi.
- Mỗi chức năng được phát triển trên một nhánh riêng.
- Không đưa file .env và node_modules lên GitHub.

## 8. Repository Backend

https://github.com/23010865-huybui/VocabLearn-BE

## 9. Tiến độ hiện tại

Đã triển khai bộ thẻ mẫu, hiển thị mức ghi nhớ và tiếp tục phiên ôn của khách.
Dùng cùng nhánh backend feature/sprint1-design. Chạy backend trước khi mở giao diện.

## 10. Kiểm thử

Chạy npm test với Node.js 24 để kiểm tra việc gộp yêu cầu tải trùng,
gửi đánh giá đúng phiên bản, đồng bộ lại khi gặp HTTP 409 và thử lại sau lỗi.
Chạy npm run lint và npm run build để kiểm tra mã nguồn và biên dịch.

| Kiểm thử giao diện thủ công | Kết quả mong đợi |
|---|---|
| Mở cửa sổ riêng tư, chọn Xem nghĩa | Hiện nghĩa, ví dụ và hai lựa chọn đánh giá |
| Chọn Chưa nhớ, hoàn thành các thẻ khác | Từ sai xuất hiện lại cuối phiên |
| Tải lại trang rồi chọn Đã nhớ cho thẻ luyện lại | Hoàn tất phiên, giữ lịch ôn ngày mai |
| Dừng backend rồi tải lại trang | Hiện thông báo lỗi và nút Tải lại |

## 11. Đăng nhập và kiểm thử trình duyệt

Chọn Đăng nhập rồi chọn Đăng ký để tạo tài khoản. Dùng email và mật khẩu
từ 8 ký tự, tối đa 72 byte. Khi đăng xuất, người học trở về hồ sơ khách cũ.
Đăng nhập cùng tài khoản trên trình duyệt khác sẽ tiếp tục bộ thẻ của tài khoản.
Thay đổi phiên được thông báo đến các tab cùng nguồn qua BroadcastChannel.

Đặt hai repo cạnh nhau, cùng nhánh feature/sprint1-design. Chạy npm ci ở cả hai,
npm run build ở VocabLearn-BE rồi npm run test:ui ở VocabLearn-FE.
Bài kiểm thử dùng Microsoft Edge đã cài trên máy và SQLite trong bộ nhớ.
Nó kiểm tra đăng ký, đánh giá thẻ, đăng xuất, khôi phục chế độ khách và đăng nhập lại.

## FR-17 · Khôi phục mật khẩu trên nhánh feature/forgot-password

Dùng cùng nhánh ở FE và BE. Chọn Đăng nhập → Quên mật khẩu? → nhập email đã đăng ký → Gửi liên kết. Trên máy phát triển không có SMTP, mở liên kết mới nhất trong VocabLearn-BE/.local-mail/reset.txt. Chỉ dùng tài khoản thử trên máy riêng, không chia sẻ tệp. Nhập mật khẩu mới hai lần rồi đăng nhập lại. Liên kết chỉ dùng được một lần trong 15 phút.

## Xem lại và học lại

Khi hoàn thành bộ thẻ, chọn **Xem lại** để đọc từ, nghĩa và ví dụ. **Học lại** mở một lượt luyện thêm toàn bộ bộ thẻ. Thẻ chưa nhớ quay về cuối hàng. Kết thúc sớm hoặc tải lại trang sẽ bỏ lượt luyện thêm, giữ nguyên lịch và mức ghi nhớ đã lưu.
