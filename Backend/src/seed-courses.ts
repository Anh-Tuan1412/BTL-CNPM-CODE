import prisma from './utils/prisma';

async function seedCourses() {
  console.log('🌱 Seeding courses...');

  // Tạo các môn học mẫu
  const courses = await Promise.all([
    prisma.course.create({
      data: {
        code: 'CS101',
        name: 'Lập trình căn bản',
        description: 'Môn học giới thiệu về lập trình cơ bản với Python',
        credits: 3,
        department: 'Công nghệ thông tin',
        instructor: 'TS. Nguyễn Văn A',
        maxStudents: 50,
        schedule: 'T2, T4: 7:00-9:00',
        room: 'A101',
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-05-15'),
        status: 'OPEN'
      }
    }),
    prisma.course.create({
      data: {
        code: 'CS201',
        name: 'Cấu trúc dữ liệu và giải thuật',
        description: 'Môn học về các cấu trúc dữ liệu cơ bản và giải thuật',
        credits: 4,
        department: 'Công nghệ thông tin',
        instructor: 'PGS. Trần Thị B',
        maxStudents: 40,
        schedule: 'T3, T5: 9:00-11:30',
        room: 'B201',
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-05-15'),
        status: 'OPEN'
      }
    }),
    prisma.course.create({
      data: {
        code: 'CS301',
        name: 'Cơ sở dữ liệu',
        description: 'Học về thiết kế và quản lý cơ sở dữ liệu',
        credits: 3,
        department: 'Công nghệ thông tin',
        instructor: 'TS. Lê Văn C',
        maxStudents: 45,
        schedule: 'T2, T6: 13:00-15:00',
        room: 'C301',
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-05-15'),
        status: 'OPEN'
      }
    }),
    prisma.course.create({
      data: {
        code: 'MA101',
        name: 'Giải tích 1',
        description: 'Môn toán giải tích cơ bản',
        credits: 4,
        department: 'Toán học',
        instructor: 'PGS. Phạm Thị D',
        maxStudents: 60,
        schedule: 'T3, T5, T7: 7:00-9:00',
        room: 'D101',
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-05-15'),
        status: 'OPEN'
      }
    }),
    prisma.course.create({
      data: {
        code: 'EN101',
        name: 'Tiếng Anh cơ bản',
        description: 'Môn học tiếng Anh giao tiếp cơ bản',
        credits: 2,
        department: 'Ngoại ngữ',
        instructor: 'ThS. Hoàng Văn E',
        maxStudents: 35,
        schedule: 'T4, T6: 15:00-17:00',
        room: 'E201',
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-05-15'),
        status: 'OPEN'
      }
    })
  ]);

  console.log(`✅ Created ${courses.length} courses`);

  // Tạo bài tập cho môn CS101
  const assignments = await Promise.all([
    prisma.assignment.create({
      data: {
        courseId: courses[0].id,
        title: 'Bài tập 1: Hello World',
        description: 'Viết chương trình in ra "Hello World" bằng Python',
        dueDate: new Date('2024-02-01T23:59:59'),
        maxScore: 100,
        fileUrl: 'https://example.com/assignment1.pdf'
      }
    }),
    prisma.assignment.create({
      data: {
        courseId: courses[0].id,
        title: 'Bài tập 2: Vòng lặp và điều kiện',
        description: 'Viết chương trình sử dụng vòng lặp for và if-else',
        dueDate: new Date('2024-02-15T23:59:59'),
        maxScore: 100
      }
    }),
    prisma.assignment.create({
      data: {
        courseId: courses[1].id,
        title: 'Bài tập 1: Linked List',
        description: 'Cài đặt danh sách liên kết đơn',
        dueDate: new Date('2024-02-10T23:59:59'),
        maxScore: 100
      }
    })
  ]);

  console.log(`✅ Created ${assignments.length} assignments`);

  console.log('🎉 Seeding completed!');
}

seedCourses()
  .catch((e) => {
    console.error('❌ Error seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
