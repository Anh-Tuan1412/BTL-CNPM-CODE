# Chức năng Quản lý Môn học - Tổng quan

## 🎯 3 Chức năng chính đã hoàn thành

### 1️⃣ Đăng ký môn học

**Frontend:** `/course-registration`  
**Backend:** `courseController.ts` + `courseRoutes.ts`

**Chức năng:**

- Xem danh sách môn học (có filter theo khoa, trạng thái)
- Đăng ký môn học (kiểm tra số lượng SV)
- Xem môn đã đăng ký
- Hủy đăng ký
- Admin duyệt/từ chối đăng ký

**Database:**

- Model `Course`: Thông tin môn học
- Model `CourseRegistration`: Đăng ký môn học
- Enums: `CourseStatus`, `RegistrationStatus`

---

### 2️⃣ Nộp bài tập

**Frontend:** `/submissions`  
**Backend:** `courseController.ts` (submissions section)

**Chức năng:**

- Xem bài tập theo môn học đã đăng ký
- Nộp bài (text + file URL)
- Kiểm tra deadline (đánh dấu nộp trễ)
- Nộp lại bài
- Xem điểm + nhận xét
- Giảng viên chấm điểm

**Database:**

- Model `Assignment`: Bài tập
- Model `Submission`: Bài nộp
- Enum: `SubmissionStatus`

---

### 3️⃣ Đổi lịch học

**Frontend:** `/schedule-change`  
**Backend:** `courseController.ts` (schedule changes section)

**Chức năng:**

- Tạo yêu cầu đổi lịch (lịch cũ → lịch mới)
- Nêu lý do đổi lịch
- Xem trạng thái yêu cầu
- Admin duyệt/từ chối
- Tự động cập nhật lịch khi được duyệt

**Database:**

- Model `ScheduleChange`: Yêu cầu đổi lịch
- Enum: `ScheduleChangeStatus`

---

## 📁 Cấu trúc file

### Backend

```
Backend/
├── prisma/
│   └── schema.prisma          # ✅ Đã thêm models mới
├── src/
│   ├── controllers/
│   │   └── courseController.ts    # ✅ Controller mới
│   ├── routes/
│   │   └── courseRoutes.ts        # ✅ Routes mới
│   ├── middlewares/
│   │   └── authMiddleware.ts      # ✅ Đã cập nhật
│   ├── seed-courses.ts            # ✅ Data mẫu
│   └── index.ts                   # ✅ Đã thêm routes
```

### Frontend

```
Frontend/
└── src/
    ├── pages/
    │   ├── CourseRegistrationPage.tsx  # ✅ Trang đăng ký môn
    │   ├── SubmissionPage.tsx          # ✅ Trang nộp bài
    │   └── ScheduleChangePage.tsx      # ✅ Trang đổi lịch
    └── App.tsx                         # ✅ Đã thêm routes
```

---

## 🚀 Hướng dẫn chạy nhanh

### 1. Setup Backend

```bash
cd Backend

# Cài đặt
npm install

# Generate Prisma Client
npx prisma generate

# Tạo migration
npx prisma migrate dev --name add_course_management

# (Optional) Seed data mẫu
npx ts-node src/seed-courses.ts

# Chạy server
npm run dev
```

### 2. Setup Frontend

```bash
cd Frontend

# Cài đặt
npm install

# Chạy
npm run dev
```

### 3. Truy cập

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Routes:
  - `/course-registration` - Đăng ký môn
  - `/submissions` - Nộp bài
  - `/schedule-change` - Đổi lịch

---

## 🔑 API Endpoints tóm tắt

### Course

- `GET /api/courses` - Danh sách môn học
- `POST /api/courses` - Tạo môn (admin)
- `GET /api/courses/:id` - Chi tiết môn

### Registration

- `POST /api/registrations` - Đăng ký môn
- `GET /api/registrations/my` - Môn đã đăng ký
- `DELETE /api/registrations/:id` - Hủy đăng ký
- `PUT /api/registrations/:id/approve` - Duyệt đăng ký

### Assignment

- `POST /api/assignments` - Tạo bài tập
- `GET /api/assignments/course/:courseId` - Bài tập của môn

### Submission

- `POST /api/submissions` - Nộp bài
- `GET /api/submissions/my` - Bài đã nộp
- `PUT /api/submissions/:id/grade` - Chấm điểm

### Schedule Change

- `POST /api/schedule-changes` - Tạo yêu cầu
- `GET /api/schedule-changes/my` - Yêu cầu của tôi
- `PUT /api/schedule-changes/:id/approve` - Duyệt
- `PUT /api/schedule-changes/:id/reject` - Từ chối

---

## 🎨 UI/UX Features

### CourseRegistrationPage

- ✅ Grid layout responsive
- ✅ Filter theo khoa & trạng thái
- ✅ Card hiển thị thông tin môn học
- ✅ Badge trạng thái (mở/đóng/đang diễn ra)
- ✅ Disable button khi hết chỗ
- ✅ Hiển thị môn đã đăng ký

### SubmissionPage

- ✅ 2-column layout (danh sách + form)
- ✅ Chọn môn học từ dropdown
- ✅ Hiển thị deadline + trạng thái
- ✅ Badge nộp trễ/đã nộp/đã chấm
- ✅ Form nộp bài (text + file URL)
- ✅ Xem điểm + feedback

### ScheduleChangePage

- ✅ Button tạo yêu cầu mới
- ✅ Form với lịch cũ → lịch mới
- ✅ Textarea nhập lý do
- ✅ Timeline hiển thị yêu cầu
- ✅ Badge trạng thái (pending/approved/rejected)
- ✅ Hiển thị lý do từ chối

---

## 💡 Tính năng đặc biệt

### Smart Features

- ✅ Tự động check số lượng SV khi đăng ký
- ✅ Tự động đánh dấu LATE khi nộp bài sau deadline
- ✅ Tự động cập nhật lịch môn học khi duyệt đổi lịch
- ✅ Prevent duplicate registration (unique constraint)
- ✅ Cascade delete khi xóa môn học

### Validation

- ✅ Kiểm tra trạng thái môn học trước khi đăng ký
- ✅ Kiểm tra số lượng SV tối đa
- ✅ Kiểm tra quyền hủy đăng ký (chỉ SV của đăng ký đó)
- ✅ Kiểm tra đã đăng ký chưa
- ✅ Kiểm tra đã nộp bài chưa (cho phép nộp lại)

---

## 📊 Database Schema

```prisma
model Course {
  id              String
  code            String @unique
  name            String
  credits         Int
  department      String
  instructor      String
  maxStudents     Int
  currentStudents Int
  schedule        String
  room            String?
  status          CourseStatus // OPEN, CLOSED, ONGOING, COMPLETED

  registrations   CourseRegistration[]
  assignments     Assignment[]
  scheduleChanges ScheduleChange[]
}

model CourseRegistration {
  id        String
  student   User
  course    Course
  status    RegistrationStatus // PENDING, APPROVED, REJECTED, DROPPED
  grade     Float?
  attendance Int
}

model Assignment {
  id          String
  course      Course
  title       String
  description String
  dueDate     DateTime
  maxScore    Float

  submissions Submission[]
}

model Submission {
  id          String
  assignment  Assignment
  student     User
  content     String?
  fileUrl     String?
  score       Float?
  feedback    String?
  status      SubmissionStatus // SUBMITTED, GRADED, LATE, MISSING
}

model ScheduleChange {
  id              String
  course          Course
  requestedBy     User
  currentSchedule String
  newSchedule     String
  reason          String
  status          ScheduleChangeStatus // PENDING, APPROVED, REJECTED
  rejectedReason  String?
}
```

---

## ✅ Checklist hoàn thành

### Backend

- [x] Tạo models trong Prisma schema
- [x] Tạo controller với đầy đủ CRUD
- [x] Tạo routes
- [x] Tích hợp authentication
- [x] Validation logic
- [x] Error handling

### Frontend

- [x] Tạo CourseRegistrationPage
- [x] Tạo SubmissionPage
- [x] Tạo ScheduleChangePage
- [x] Responsive design với Tailwind
- [x] Form validation
- [x] API integration
- [x] Error handling

### Documentation

- [x] API documentation
- [x] Setup guide
- [x] User guide
- [x] Seed data script

---

## 🎓 Use Cases

### Sinh viên

1. Đăng nhập
2. Vào `/course-registration` → Đăng ký môn
3. Chờ admin duyệt
4. Vào `/submissions` → Làm bài tập
5. Vào `/schedule-change` → Yêu cầu đổi lịch

### Giảng viên/Admin

1. Tạo môn học mới (API)
2. Duyệt đăng ký của SV
3. Tạo bài tập
4. Chấm điểm bài nộp
5. Duyệt/từ chối yêu cầu đổi lịch

---

## 🔧 Tech Stack

**Backend:**

- Node.js + Express + TypeScript
- Prisma ORM
- PostgreSQL
- JWT Auth
- bcryptjs

**Frontend:**

- React 18 + TypeScript
- Vite
- TailwindCSS
- React Router v6
- Axios

---

## 📝 Notes

- Tất cả API đều require authentication (JWT token)
- Frontend routes đã được tích hợp vào MainLayout
- Database migration cần chạy trước khi sử dụng
- Seed script tạo 5 môn học + 3 bài tập mẫu

---

Đã hoàn thành đầy đủ 3 chức năng như yêu cầu! 🎉
