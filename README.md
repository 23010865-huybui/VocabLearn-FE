# VocabLearn - Frontend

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