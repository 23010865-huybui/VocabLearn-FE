# VocabLearn · Thiết kế luồng học và ôn từ

**Sprint 1 · Chờ mentor duyệt**
[Thứ tự ưu tiên](README.md#uu-tien) · [Toàn bộ 25 phác thảo](SCREENS.md) · [Bản dùng trên điện thoại](docs/wireframes/mobile.png)

Người học chọn một bài trong chủ đề, học từng thẻ, làm bài và xem kết quả. Khi quay lại, họ thấy các từ đến hạn của riêng mình. Quản trị viên chuẩn bị nội dung và theo dõi hoạt động học.

[Phản hồi góp ý của mentor về card_id](#lien-ket-the)

## ERD

Hai sơ đồ dưới đây là hai phần của cùng một mô hình. `users` và `lessons` xuất hiện ở cả hai để nối luồng học với lượt làm bài. Chỉ hiển thị các trường liên quan đến luồng chính theo `VocabLearn-BE/src/database/learning-schema.ts`.

**PK** là khóa chính, **FK** là khóa ngoại, **UK** là khóa duy nhất. Các trường cùng mang PK trong một bảng tạo thành một khóa ghép. Ký hiệu `||` biểu thị đúng một, `o{` biểu thị từ không đến nhiều và `o|` biểu thị không hoặc một.

### Chủ đề, bài học và lịch ôn

```mermaid
erDiagram
    topics ||--o{ lessons : "gồm"
    lessons ||--o{ lesson_cards : "sắp xếp"
    vocabulary ||--o{ lesson_cards : "xuất hiện trong"
    vocabulary ||--o{ review_progress : "được ôn"
    users ||--o{ review_progress : "có lịch"
    topics {
        string id PK
        string name UK
    }
    lessons {
        string id PK
        string topic_id FK
        string title
    }
    lesson_cards {
        string lesson_id PK, FK
        string card_id PK, FK
        int position_no
    }
    vocabulary {
        string id PK
        string word
        string meaning
        string example
    }
    users {
        string id PK
        string email UK
        string role
    }
    review_progress {
        string user_id PK, FK
        string card_id PK, FK
        bigint due
        int repetitions
        int days
        double ease
    }
```

Một từ có thể nằm trong nhiều bài. Cặp `(lesson_id, position_no)` là duy nhất để hai thẻ trong cùng bài không trùng vị trí. Nếu Mai học “commute” ở hai bài, cả hai dùng chung một lịch của Mai. Khi An học từ đó, An có lịch riêng. Màn hình 07 lọc theo người học và lấy các dòng có `due` đến hạn, sắp xếp từ cũ nhất.

### Đề, câu hỏi và lượt làm bài

```mermaid
erDiagram
    lessons ||--o{ quizzes : "có đề"
    quizzes ||--o{ questions : "gồm"
    vocabulary |o--o{ questions : "được kiểm tra"
    vocabulary {
        string id PK
    }
    questions ||--o{ answer_options : "có lựa chọn"
    answer_options ||--o| answer_keys : "là đáp án đúng"
    users ||--o{ quiz_attempts : "thực hiện"
    quizzes ||--o{ quiz_attempts : "được làm"
    quiz_attempts ||--o{ quiz_answers : "ghi nhận"
    questions ||--o{ quiz_answers : "được trả lời"
    answer_options ||--o{ quiz_answers : "được chọn"
    users {
        string id PK
    }
    lessons {
        string id PK
    }
    quizzes {
        string id PK
        string lesson_id FK
        string title
    }
    questions {
        string id PK
        string quiz_id FK
        string card_id FK
        string prompt
    }
    answer_options {
        string question_id PK, FK
        int option_no PK
        string content
    }
    answer_keys {
        string question_id PK, FK
        int option_no FK
    }
    quiz_attempts {
        string id PK
        string user_id FK
        string quiz_id FK
        bigint started_at
        bigint submitted_at
    }
    quiz_answers {
        string attempt_id PK, FK
        string question_id PK, FK
        string quiz_id FK
        int option_no FK
        int correct
    }
```

- Mỗi lần làm lại sinh một `quiz_attempts.id` mới. Khóa chính của `quiz_answers` giới hạn một câu trả lời cho mỗi câu hỏi trong một lượt.
- Hai khóa ngoại ghép `(attempt_id, quiz_id)` và `(question_id, quiz_id)` tham chiếu lần lượt đến `quiz_attempts(id, quiz_id)` và `questions(id, quiz_id)`. Nhờ đó không thể gán câu của đề khác vào lượt hiện tại.
- Cả đáp án chuẩn và lựa chọn của học viên đều tham chiếu `answer_options(question_id, option_no)`. Mỗi câu có tối đa một đáp án chuẩn. Khi xuất bản cần kiểm tra có đủ đáp án.

<a id="lien-ket-the"></a>
### Liên kết câu hỏi với thẻ từ

**Đề xuất của em.** `quiz_id` xác định đề, còn mỗi bài có thể chứa nhiều thẻ. Vì vậy, khi người học trả lời sai, chỉ biết đề sẽ không đủ để chọn đúng từ cần ôn. Với phạm vi hiện tại, mỗi câu kiểm tra tối đa một thẻ. Em chọn lưu khóa ngoại trực tiếp để lấy thẻ khi chấm mà không cần nối thêm bảng. Nếu sau này một câu kiểm tra nhiều thẻ, có thể dùng bảng liên kết với khóa ghép `(question_id, card_id)`.

**Kết quả kiểm tra trên SQLite.** Trong bài thử có một câu gắn thẻ và một câu tổng hợp, người học trả lời đúng cả hai, được 2/2 điểm và chỉ có một lịch ôn cho đúng thẻ đã gắn. API cũng từ chối thẻ thuộc bài khác. [Xem kiểm thử chấm bài](https://github.com/23010865-huybui/VocabLearn-BE/blob/cfa76ec0c2305ad93a7d14d5794843439108d4a6/test/platform.e2e-spec.ts#L138-L152) · [Chuyển dữ liệu và thêm khóa ngoại](https://github.com/23010865-huybui/VocabLearn-BE/blob/cfa76ec0c2305ad93a7d14d5794843439108d4a6/src/database/platform.ts#L159) · [Chọn thẻ theo bài](https://github.com/23010865-huybui/VocabLearn-FE/commit/d49c4e29444294527f840a42a9bbb19396bf2782)

Mỗi câu hỏi có một trường **questions.card_id** tham chiếu **vocabulary.id**. Một thẻ có thể được dùng cho nhiều câu. Nếu xóa thẻ, ON DELETE SET NULL giữ lại câu hỏi. Các liên kết cũ được chuyển từ question_words sang cột mới.

| Tình huống | Cách xử lý |
|---|---|
| Soạn câu hỏi về “airport” | Chọn đề rồi chọn thẻ “airport” trong bài của đề. Backend đối chiếu lesson_cards trước khi lưu |
| Thẻ thuộc bài khác | Từ chối lưu với HTTP 400 |
| Câu tổng hợp | Lưu NULL, chấm điểm nhưng không đổi lịch ôn |
| Câu có thẻ hợp lệ | Cập nhật lịch của người nộp bài cho đúng thẻ |

Đề xuất tiếp theo là chỉ dùng lần chấm đầu tiên nếu một phiên học có nhiều câu cùng kiểm tra một thẻ. Hiện tại hệ thống chấm theo từng câu.

## Phác thảo và chức năng

Các hình dùng dữ liệu mẫu. Mã FR đối chiếu với bảng ưu tiên trong README. Luồng học chính đi qua 01 → 03 → 04 → 05 → 06 → 07. Quản trị viên chuẩn bị bài ở 11 và soạn câu hỏi ở 12.

### 01 · Đăng nhập

**FR-01** · Đăng nhập bằng email, mở đăng ký hoặc khôi phục mật khẩu.

![01 · Đăng nhập](docs/wireframes/01.png)

### 02 · Thiết lập học tập

**FR-02** · Lưu mục tiêu từ mới mỗi ngày, trình độ và chủ đề quan tâm.

![02 · Thiết lập học tập](docs/wireframes/02.png)

### 03 · Kho từ và bài học

**FR-03, 04** · Lọc theo trình độ, chủ đề và từ khóa. Chọn bài hoặc lưu từ vào sổ tay.

![03 · Kho từ và bài học](docs/wireframes/03.png)

### 04 · Flashcard

**FR-04, 13–14** · Lật thẻ, nghe phát âm và tự đánh giá. Theo thiết kế, chỉ câu đã chấm mới đổi lịch.

![04 · Flashcard](docs/wireframes/04.png)

### 05 · Trắc nghiệm Anh – Việt

**FR-05, 15** · Chọn nghĩa tiếng Việt cho từ tiếng Anh rồi nộp câu trả lời.

![05 · Trắc nghiệm Anh – Việt](docs/wireframes/05.png)

### 06 · Kết quả

**FR-05, 16** · Xem điểm và lỗi sai. Luyện lại hoặc mở lịch ôn.

![06 · Kết quả](docs/wireframes/06.png)

### 07 · Ôn hôm nay

**FR-07** · Xếp từ quá hạn lên trước, bắt đầu lượt ôn hoặc xem lần hẹn kế tiếp.

![07 · Ôn hôm nay](docs/wireframes/07.png)

### 08 · Sổ tay

**FR-06** · Tìm trong từ đã lưu và bỏ lưu mà vẫn giữ lịch sử.

![08 · Sổ tay](docs/wireframes/08.png)

### 09 · Tiến độ

**FR-08** · Theo dõi mức nhớ, tỷ lệ đúng và mục tiêu ngày.

![09 · Tiến độ](docs/wireframes/09.png)

### 10 · Quản lý tài khoản

**FR-09** · Tìm tài khoản, lọc trạng thái, khóa hoặc mở khóa người học.

![10 · Quản lý tài khoản](docs/wireframes/10.png)

### 11 · Quản lý nội dung

**FR-10** · Soạn chủ đề và bài học, gắn từ theo thứ tự và ẩn nội dung.

![11 · Quản lý nội dung](docs/wireframes/11.png)

### 12 · Soạn câu hỏi

**FR-11** · Chọn bài và thẻ cần kiểm tra, nhập lựa chọn và đánh dấu đáp án đúng. Câu tổng hợp có thể bỏ trống thẻ.

![12 · Soạn câu hỏi](docs/wireframes/12.png)

### 13 · Tổng quan quản trị

**FR-12** · Đối chiếu số tài khoản, từ, bài học và phiên hoàn tất.

![13 · Tổng quan quản trị](docs/wireframes/13.png)

## Phiếu duyệt của mentor

- [ ] Kiểm tra một từ thuộc hai bài và hai người có lịch ôn độc lập.
- [ ] Kiểm tra hai lượt làm cùng đề giữ kết quả riêng và không nhận câu của đề khác.
- [ ] Duyệt chức năng từng màn hình, thứ tự P0–P3 và quy tắc cập nhật lịch sau khi chấm.

**Người duyệt** __________ · **Ngày** __________ · **Kết luận hoặc yêu cầu chỉnh sửa** __________
