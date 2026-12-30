# VocabLearn - Frontend

## Sprint 1 · Thiết kế dữ liệu và màn hình · 05/01/2027

[Mở minh chứng Sprint 1 gồm ERD, 13 màn hình chính và phiếu duyệt](MINH-CHUNG.md)

[Hồ sơ ngoại tuyến](sprint-1.html) · [25 phác thảo và luồng sử dụng](SCREENS.md)


<a id="uu-tien"></a>

### Thứ tự ưu tiên chức năng

Ưu tiên P0 để người học hoàn thành một bài và biết từ nào cần ôn. P1 dùng dữ liệu từ các lượt học để theo dõi tiến độ. P2 và P3 mở rộng sau khi mentor duyệt luồng chính.

Thực hiện từ trên xuống. P0 và P1 thuộc dự thảo chính. Đây là thứ tự triển khai đề xuất, chưa phải kết quả nghiệm thu.

| Ưu tiên | Chức năng | Kết quả mong đợi |
|---|---|---|
| P0 · Nền tảng | FR-01, 09, 10 | Tài khoản, phân quyền và nội dung. Kiểm tra tài khoản bị khóa mất quyền truy cập. |
| P0 · Luồng học | FR-03, 04, 11, 05, 07 | Chọn bài → lật thẻ → làm bài → chấm điểm → cập nhật lịch ôn riêng. |
| P1 · Theo dõi | FR-02, 06, 08, 12 | Thiết lập, sổ tay và thống kê. Đếm một từ duy nhất dù xuất hiện trong nhiều bài. |
| P2 · Xin duyệt | FR-13–16 | Học tiếp, nhiều nghĩa, gửi lại khi mất mạng và xem bài cũ. |
| P3 · Mở rộng | FR-17–18 | Đã có bản thử khôi phục mật khẩu. Nhập Excel chưa triển khai. |


## 1. Giới thiệu dự án

Website hỗ trợ học và ghi nhớ từ vựng tiếng Anh thông qua
Flashcard, luyện tập tương tác và phương pháp lặp lại
ngắt quãng (Spaced Repetition).

## 2. Thông tin dự án

- Sinh viên thực hiện: Bùi Quang Huy
- Mã sinh viên: 23010865
- Đơn vị thực tập: Rikkei IOC
- Trường: Đại học Phenikaa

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
git clone https://github.com/23010865-huybui/VocabLearn-FE.git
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
├── src/
│   ├── assets/
│   ├── App.tsx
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

Sprint 1 - Khởi tạo base code.

Đã thiết lập cấu trúc dự án ReactJS, TypeScript và Vite.
Giao diện hiện tại là giao diện mẫu. Các chức năng nghiệp vụ
sẽ được triển khai trong những sprint tiếp theo.
