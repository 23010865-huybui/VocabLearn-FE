# Sprint 2 · Đăng ký, đăng nhập và phân quyền

Nhánh `feature/auth-profile` ở cả FE và BE. Ảnh chụp từ Edge với tài khoản thử nghiệm và SQLite riêng. Các kiểm thử này chưa xác nhận môi trường MySQL.

| Yêu cầu | Kết quả kiểm tra |
|---|---|
| Đăng ký | Tạo tài khoản người học. Từ chối tự gán vai trò. |
| Mật khẩu | Kiểm tra giá trị lưu khác mật khẩu gốc và bcrypt.compare xác nhận khớp. |
| Trùng email | Chuẩn hóa chữ hoa, chữ thường và khoảng trắng. Đăng ký lại trả 409 EMAIL_TAKEN. |
| Sửa hồ sơ | PATCH /api/auth/me đổi tên hiển thị của chính người đăng nhập. Tên trùng trả 409. Không cho sửa email, ID hoặc quyền. |
| Đăng xuất, đăng nhập lại | Sau đăng xuất, yêu cầu đổi tên trả 401. Đăng nhập lại thấy tên Minh Anh đã lưu. |
| Phân quyền | Người học gọi GET /api/admin/users nhận 403. Tài khoản quản trị thử nghiệm xem được tổng quan và tạo chủ đề. |

## Minh chứng website trên Edge · 1920 × 1080

Các ảnh được nhóm theo chức năng. Kiểm thử API đạt 10/10 ca trong 5 bộ. Trong phiên người học, GET /api/admin/users trả 403. Sau đăng xuất, GET /api/auth/me trả user bằng null.

### 1. Đăng ký tài khoản người học

![Đăng ký tài khoản người học](desktop/01-register.png)

### 2. Từ chối email trùng kể cả khi đổi chữ hoa, chữ thường

![Từ chối email trùng kể cả khi đổi chữ hoa, chữ thường](desktop/07-duplicate-email.png)

### 3. Đăng nhập bằng tài khoản đã đăng ký

![Đăng nhập bằng tài khoản đã đăng ký](desktop/03-login.png)

### 4. Đổi tên hiển thị từ Học viên thành Minh Anh

![Đổi tên hiển thị từ Học viên thành Minh Anh](desktop/02-profile.png)

### 5. Tên mới vẫn hiển thị sau khi đăng nhập lại

![Tên mới vẫn hiển thị sau khi đăng nhập lại](desktop/04-learner.png)

### 6. Quản trị viên truy cập trang tổng quan

![Quản trị viên truy cập trang tổng quan](desktop/05-admin.png)

### 7. Sau đăng xuất, giao diện quay về chế độ khách

![Sau đăng xuất, giao diện quay về chế độ khách](desktop/06-logout.png)

## Kiểm tra bố cục hẹp · 390 × 844

[Đăng ký](mobile/01-register.png) · [Sửa hồ sơ](mobile/02-profile.png)

## Chạy lại

Đặt hai repo cạnh nhau. Sau khi cài thư viện, chạy trong BE rồi mới chạy FE vì kịch bản Edge dùng bản build BE.

~~~powershell
cd VocabLearn-BE
npm.cmd run build
npm.cmd run test:e2e -- --runInBand
cd ../VocabLearn-FE
npm.cmd run build
$env:CAPTURE_AUTH='1'
npm.cmd run test:ui
~~~

Kịch bản tự tạo tài khoản thử nghiệm và gán quyền quản trị trong cơ sở dữ liệu test sau khi đã kiểm tra vai trò người học.
