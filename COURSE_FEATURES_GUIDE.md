# Hướng dẫn sử dụng các chức năng mới

## 📚 Các chức năng đã được thêm

### 1. Đăng ký môn học (Course Registration)

### 2. Nộp bài tập (Assignment Submission)

### 3. Yêu cầu đổi lịch học (Schedule Change Request)

---

## 🚀 Cài đặt và Chạy

### Backend

```bash
cd Backend

# Cài đặt dependencies
npm install

# Cập nhật database schema
npx prisma generate
npx prisma migrate dev --name add_course_features

# Chạy server
npm run dev
```

### Frontend

```bash
cd Frontend

# Cài đặt dependencies
npm install

# Chạy development server
npm run dev
```

---

## 📋 API Endpoints

### Course Management

#### Lấy danh sách môn học

```
GET /api/courses?status=OPEN&department=CNTT
```

#### Lấy chi tiết môn học

```
GET /api/courses/:id
```

#### Tạo môn học mới (Admin)

```
POST /api/courses
Body: {
  "code": "CS101",
  "name": "Lập trình căn bản",
  "description": "Môn học về lập trình",
  "credits": 3,
  "department": "CNTT",
  "instructor": "Nguyễn Văn A",
  "maxStudents": 50,
  "schedule": "T2, T4: 7:00-9:00",
  "room": "A101",
  "startDate": "2024-01-01",
  "endDate": "2024-05-01"
}
```

#### Cập nhật môn học

```
PUT /api/courses/:id
```

#### Xóa môn học

```
DELETE /api/courses/:id
```

### Course Registration

#### Đăng ký môn học

```
POST /api/registrations
Body: {
  "courseId": "course-id-here"
}
```

#### Lấy danh sách đăng ký của sinh viên

```
GET /api/registrations/my
```

#### Hủy đăng ký

```
DELETE /api/registrations/:id
```

#### Duyệt đăng ký (Admin/Giảng viên)

```
PUT /api/registrations/:id/approve
```

### Assignment Management

#### Tạo bài tập mới

```
POST /api/assignments
Body: {
  "courseId": "course-id-here",
  "title": "Bài tập 1",
  "description": "Mô tả bài tập",
  "dueDate": "2024-02-01T23:59:59",
  "maxScore": 100,
  "fileUrl": "https://example.com/assignment.pdf"
}
```

#### Lấy danh sách bài tập của môn học

```
GET /api/assignments/course/:courseId
```

#### Xóa bài tập

```
DELETE /api/assignments/:id
```

### Submission Management

#### Nộp bài

```
POST /api/submissions
Body: {
  "assignmentId": "assignment-id-here",
  "content": "Nội dung bài làm",
  "fileUrl": "https://drive.google.com/file/..."
}
```

#### Lấy danh sách bài nộp của sinh viên

```
GET /api/submissions/my
```

#### Lấy danh sách bài nộp của một bài tập (Giảng viên)

```
GET /api/submissions/assignment/:assignmentId
```

#### Chấm điểm (Giảng viên)

```
PUT /api/submissions/:id/grade
Body: {
  "score": 85,
  "feedback": "Bài làm tốt!"
}
```

### Schedule Change Management

#### Tạo yêu cầu đổi lịch

```
POST /api/schedule-changes
Body: {
  "courseId": "course-id-here",
  "newSchedule": "T3, T5: 9:00-11:00",
  "newRoom": "B201",
  "reason": "Lý do đổi lịch"
}
```

#### Lấy danh sách yêu cầu đổi lịch

```
GET /api/schedule-changes?status=PENDING&courseId=xxx
```

#### Lấy yêu cầu đổi lịch của tôi

```
GET /api/schedule-changes/my
```

#### Duyệt yêu cầu (Admin)

```
PUT /api/schedule-changes/:id/approve
```

#### Từ chối yêu cầu (Admin)

```
PUT /api/schedule-changes/:id/reject
Body: {
  "reason": "Lý do từ chối"
}
```

---

## 🎨 Frontend Routes

- `/course-registration` - Trang đăng ký môn học
- `/submissions` - Trang nộp bài tập
- `/schedule-change` - Trang yêu cầu đổi lịch học

---

## 💾 Database Models

### Course

- Thông tin môn học: mã môn, tên, mô tả, số tín chỉ
- Thông tin giảng viên, khoa
- Lịch học, phòng học
- Số lượng sinh viên tối đa/hiện tại
- Trạng thái: OPEN, CLOSED, ONGOING, COMPLETED

### CourseRegistration

- Liên kết sinh viên - môn học
- Trạng thái: PENDING, APPROVED, REJECTED, DROPPED
- Điểm số, số buổi tham gia

### Assignment

- Bài tập của môn học
- Tiêu đề, mô tả, hạn nộp
- Điểm tối đa, file đề bài

### Submission

- Bài nộp của sinh viên
- Nội dung, file đính kèm
- Điểm số, nhận xét
- Trạng thái: SUBMITTED, GRADED, LATE, MISSING

### ScheduleChange

- Yêu cầu đổi lịch
- Lịch hiện tại vs lịch mới
- Lý do đổi lịch
- Trạng thái: PENDING, APPROVED, REJECTED

---

## 🔐 Authentication

Tất cả API endpoints đều yêu cầu authentication. Gửi token trong header:

```
Authorization: Bearer <your-jwt-token>
```

---

## 📝 Ví dụ sử dụng

### 1. Sinh viên đăng ký môn học

1. Truy cập `/course-registration`
2. Xem danh sách môn học đang mở
3. Click "Đăng ký" trên môn học mong muốn
4. Chờ admin/giảng viên duyệt

### 2. Sinh viên nộp bài tập

1. Truy cập `/submissions`
2. Chọn môn học
3. Xem danh sách bài tập
4. Click "Nộp bài" trên bài tập cần nộp
5. Nhập nội dung hoặc upload file
6. Click "Nộp bài"

### 3. Sinh viên yêu cầu đổi lịch

1. Truy cập `/schedule-change`
2. Click "Tạo yêu cầu mới"
3. Chọn môn học
4. Nhập lịch mới đề xuất
5. Nêu lý do đổi lịch
6. Gửi yêu cầu và chờ duyệt

---

## 🎯 Tính năng chính

### Đăng ký môn học

- ✅ Lọc môn học theo khoa, trạng thái
- ✅ Hiển thị thông tin đầy đủ (giảng viên, lịch, phòng, số lượng SV)
- ✅ Kiểm tra số lượng sinh viên tối đa
- ✅ Hệ thống duyệt đăng ký (PENDING → APPROVED)
- ✅ Hủy đăng ký

### Nộp bài tập

- ✅ Hiển thị bài tập theo môn học
- ✅ Kiểm tra hạn nộp (đánh dấu nộp trễ)
- ✅ Upload file hoặc nhập nội dung
- ✅ Nộp lại bài (cập nhật)
- ✅ Xem điểm và nhận xét từ giảng viên
- ✅ Giảng viên chấm điểm

### Đổi lịch học

- ✅ Tạo yêu cầu đổi lịch với lý do
- ✅ Đề xuất lịch mới và phòng mới
- ✅ Hệ thống duyệt/từ chối yêu cầu
- ✅ Tự động cập nhật lịch khi được duyệt
- ✅ Xem lịch sử yêu cầu

---

## 🛠️ Công nghệ sử dụng

### Backend

- Node.js + Express
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT Authentication

### Frontend

- React + TypeScript
- TailwindCSS
- React Router
- Axios

---

## 📌 Lưu ý

1. **Phải đăng nhập** để sử dụng các chức năng
2. **Phải đăng ký môn học** trước khi nộp bài hoặc đổi lịch
3. **Đăng ký phải được duyệt** (status = APPROVED) để truy cập bài tập
4. **Nộp bài sau deadline** sẽ được đánh dấu "LATE"
5. **Yêu cầu đổi lịch** cần admin duyệt trước khi áp dụng

---

## 🐛 Troubleshooting

### Lỗi khi migrate database

```bash
npx prisma migrate reset
npx prisma generate
npx prisma migrate dev
```

### Lỗi CORS

Kiểm tra Backend đã enable CORS chưa:

```typescript
app.use(cors());
```

### Token không hợp lệ

Đăng nhập lại để lấy token mới

---

## 📧 Liên hệ

Nếu có vấn đề, vui lòng tạo issue trên GitHub.
