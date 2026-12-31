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
    questions ||--o| question_words : "gắn tối đa một thẻ"
    vocabulary ||--o{ question_words : "được hỏi trong"
    vocabulary {
        string id PK
    }
    question_words {
        string question_id PK, FK
        string card_id FK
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
### Câu hỏi nào làm thay đổi lịch ôn của thẻ nào?

Từ đề chỉ xác định được bài học. Một bài có nhiều thẻ nên không thể suy ra thẻ cần ôn từ `quiz_id` hoặc thứ tự câu. Em đề xuất giữ bảng liên kết **question_words** đã có ở bản tích hợp và bổ sung bảng này vào ERD Sprint 1.

| Trường | Ràng buộc | Ý nghĩa |
|---|---|---|
| question_id | PK, FK → questions.id | Mỗi câu có tối đa một dòng liên kết |
| card_id | NOT NULL, FK → vocabulary.id | Một thẻ có thể được hỏi trong nhiều câu |

Đặt `card_id` trực tiếp trong `questions` dưới dạng khóa ngoại cho phép NULL cũng diễn tả được quan hệ này và giảm một phép nối. Giữ bảng hiện có tránh phải chuyển dữ liệu và tránh hai nơi cùng lưu thẻ của một câu. Câu không gắn thẻ sẽ không có dòng liên kết.

**Ví dụ.** Bài Sân bay có thẻ V01 “airport” và V02 “flight”. Câu Q01 hỏi nghĩa của “airport” được lưu thành (Q01, V01). Khi chấm Q01, hệ thống chỉ xét lịch của V01 cho người nộp bài. Câu tổng hợp Q02 không gắn thẻ vẫn được tính điểm.

#### Kiểm tra khi soạn và chấm bài

| Tình huống | Kết quả mong đợi |
|---|---|
| Chọn thẻ thuộc bài của đề | Lưu liên kết sau khi kiểm tra cặp (quizzes.lesson_id, card_id) trong lesson_cards |
| Chọn thẻ của bài khác | Từ chối lưu. Hai khóa ngoại riêng lẻ chỉ kiểm tra sự tồn tại |
| Câu tổng hợp không có thẻ | Chấm điểm, bỏ qua cập nhật lịch |
| Câu luyện từ cũ chưa gắn thẻ | Đề xuất để quản trị viên rà soát trước khi xuất bản lại, không tự đoán từ nội dung |
| Hai câu cùng kiểm tra V01 trong một phiên | Đề xuất tính điểm cả hai, chỉ dùng kết quả đầu tiên để đổi lịch V01 |

**Phạm vi thực hiện.** Bản tích hợp đã có [bảng liên kết](https://github.com/23010865-huybui/VocabLearn-BE/blob/24d2030b49147a366cbd132d95cdd1275c32f297/src/database/platform.ts#L25-L26), [kiểm tra thẻ thuộc bài](https://github.com/23010865-huybui/VocabLearn-BE/blob/24d2030b49147a366cbd132d95cdd1275c32f297/src/modules/learning/manage.ts#L296-L312) và [chấm theo từng câu có thẻ](https://github.com/23010865-huybui/VocabLearn-BE/blob/24d2030b49147a366cbd132d95cdd1275c32f297/src/modules/learning/learning.ts#L339-L362). Quy tắc một lần mỗi phiên cần mentor duyệt. Nếu được duyệt, lưu mốc đầu tiên với khóa duy nhất (session_id, card_id) trong cùng giao dịch cập nhật lịch. Phiên ở đây là phiên học của một người, bao gồm cả lượt luyện lại.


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
