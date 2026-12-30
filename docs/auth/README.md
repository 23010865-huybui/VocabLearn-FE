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

## Ảnh chạy thử

### 1. Đăng ký trên điện thoại
![Đăng ký ở kích thước điện thoại](01-register.png)

### 2. Đổi tên từ Học viên thành Minh Anh
![Sửa hồ sơ](02-profile.png)

### 3. Đăng nhập lại sau khi đăng xuất
![Đăng nhập](03-login.png)

### 4. Người học thấy tên đã lưu
![Giao diện học viên](04-learner.png)

### 5. Quản trị viên xem tổng quan
![Tổng quan quản trị](05-admin.png)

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
