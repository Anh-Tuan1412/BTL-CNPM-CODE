import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// ===== COURSE MANAGEMENT =====

// Lấy danh sách tất cả môn học
export const getAllCourses = async (req: Request, res: Response) => {
  try {
    const { status, department } = req.query;
    
    const where: any = {};
    if (status) where.status = status;
    if (department) where.department = department;

    const courses = await prisma.course.findMany({
      where,
      include: {
        _count: {
          select: { registrations: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(courses);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Lấy chi tiết một môn học
export const getCourseById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        registrations: {
          include: {
            student: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        assignments: true,
        _count: {
          select: { registrations: true }
        }
      }
    });

    if (!course) {
      return res.status(404).json({ error: 'Không tìm thấy môn học' });
    }

    res.json(course);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Tạo môn học mới (chỉ admin/giảng viên)
export const createCourse = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (user.role !== 'ADMIN' && user.role !== 'MENTOR') {
      return res.status(403).json({ error: 'Bạn không có quyền tạo môn học' });
    }

    const {
      code,
      name,
      description,
      credits,
      department,
      instructor,
      maxStudents,
      schedule,
      room,
      startDate,
      endDate
    } = req.body;

    const course = await prisma.course.create({
      data: {
        code,
        name,
        description,
        credits: parseInt(credits),
        department,
        instructor,
        maxStudents: parseInt(maxStudents),
        schedule,
        room,
        startDate: new Date(startDate),
        endDate: new Date(endDate)
      }
    });

    res.status(201).json(course);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Cập nhật môn học
export const updateCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const course = await prisma.course.update({
      where: { id },
      data: updateData
    });

    res.json(course);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Xóa môn học
export const deleteCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.course.delete({
      where: { id }
    });

    res.json({ message: 'Đã xóa môn học thành công' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// ===== COURSE REGISTRATION =====

// Đăng ký môn học
export const registerCourse = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.body;
    const studentId = (req as any).user.userId; // From auth middleware

    // Kiểm tra môn học có tồn tại không
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        _count: {
          select: { registrations: { where: { status: 'APPROVED' } } }
        }
      }
    });

    if (!course) {
      return res.status(404).json({ error: 'Không tìm thấy môn học' });
    }

    // Kiểm tra trạng thái môn học
    if (course.status !== 'OPEN') {
      return res.status(400).json({ error: 'Môn học không mở đăng ký' });
    }

    // Kiểm tra số lượng sinh viên
    if (course._count.registrations >= course.maxStudents) {
      return res.status(400).json({ error: 'Môn học đã đủ số lượng sinh viên' });
    }

    // Kiểm tra đã đăng ký chưa
    const existingRegistration = await prisma.courseRegistration.findFirst({
      where: {
        studentId: studentId,
        courseId: courseId
      }
    });

    if (existingRegistration) {
      return res.status(400).json({ error: 'Bạn đã đăng ký môn học này rồi' });
    }

    // Tạo đăng ký mới (Tự động duyệt)
    const registration = await prisma.$transaction(async (tx: any) => {
      const newReg = await tx.courseRegistration.create({
        data: {
          studentId,
          courseId,
          status: 'APPROVED' // Tự động duyệt ngay lập tức
        },
        include: {
          course: true,
          student: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      // Cập nhật số lượng sinh viên hiện tại
      await tx.course.update({
        where: { id: courseId },
        data: { currentStudents: { increment: 1 } }
      });

      return newReg;
    });

    res.status(201).json(registration);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Lấy danh sách đăng ký của sinh viên
export const getMyRegistrations = async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).user.userId;

    const registrations = await prisma.courseRegistration.findMany({
      where: { studentId },
      include: {
        course: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(registrations);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Hủy đăng ký môn học
export const cancelRegistration = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const studentId = (req as any).user.userId;

    const registration = await prisma.courseRegistration.findUnique({
      where: { id }
    });

    if (!registration) {
      return res.status(404).json({ error: 'Không tìm thấy đăng ký' });
    }

    if (registration.studentId !== studentId) {
      return res.status(403).json({ error: 'Không có quyền hủy đăng ký này' });
    }

    await prisma.courseRegistration.update({
      where: { id },
      data: { status: 'DROPPED' }
    });

    res.json({ message: 'Đã hủy đăng ký thành công' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Duyệt đăng ký (admin/giảng viên)
export const approveRegistration = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const registration = await prisma.courseRegistration.update({
      where: { id },
      data: { status: 'APPROVED' }
    });

    // Cập nhật số lượng sinh viên hiện tại
    await prisma.course.update({
      where: { id: registration.courseId },
      data: { currentStudents: { increment: 1 } }
    });

    res.json(registration);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// ===== ASSIGNMENT MANAGEMENT =====

// Tạo bài tập mới
export const createAssignment = async (req: Request, res: Response) => {
  try {
    const {
      courseId,
      title,
      description,
      dueDate,
      maxScore,
      fileUrl
    } = req.body;

    const assignment = await prisma.assignment.create({
      data: {
        courseId,
        title,
        description,
        dueDate: new Date(dueDate),
        maxScore,
        fileUrl
      }
    });

    res.status(201).json(assignment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Lấy danh sách bài tập của môn học
export const getAssignmentsByCourse = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;

    const assignments = await prisma.assignment.findMany({
      where: { courseId },
      include: {
        _count: {
          select: { submissions: true }
        }
      },
      orderBy: { dueDate: 'asc' }
    });

    res.json(assignments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Cập nhật bài tập
export const updateAssignment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      dueDate,
      maxScore,
      fileUrl
    } = req.body;

    const assignment = await prisma.assignment.update({
      where: { id },
      data: {
        title,
        description,
        dueDate: new Date(dueDate),
        maxScore,
        fileUrl
      }
    });

    res.json(assignment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Xóa bài tập
export const deleteAssignment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.assignment.delete({
      where: { id }
    });

    res.json({ message: 'Đã xóa bài tập thành công' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// ===== SUBMISSION MANAGEMENT =====

// Nộp bài
export const submitAssignment = async (req: Request, res: Response) => {
  try {
    const { assignmentId, content, fileUrl } = req.body;
    const studentId = (req as any).user.userId;

    // Kiểm tra bài tập có tồn tại không
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId }
    });

    if (!assignment) {
      return res.status(404).json({ error: 'Không tìm thấy bài tập' });
    }

    // Kiểm tra đã nộp chưa
    const existingSubmission = await prisma.submission.findUnique({
      where: {
        assignmentId_studentId: {
          assignmentId,
          studentId
        }
      }
    });

    const now = new Date();
    const isLate = now > assignment.dueDate;

    if (existingSubmission) {
      // Cập nhật bài nộp
      const updated = await prisma.submission.update({
        where: { id: existingSubmission.id },
        data: {
          content,
          fileUrl,
          status: isLate ? 'LATE' : 'SUBMITTED',
          submittedAt: now
        },
        include: {
          assignment: true
        }
      });

      return res.json(updated);
    }

    // Tạo bài nộp mới
    const submission = await prisma.submission.create({
      data: {
        assignmentId,
        studentId,
        content,
        fileUrl,
        status: isLate ? 'LATE' : 'SUBMITTED'
      },
      include: {
        assignment: true
      }
    });

    res.status(201).json(submission);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Lấy danh sách bài nộp của sinh viên
export const getMySubmissions = async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).user.userId;

    const submissions = await prisma.submission.findMany({
      where: { studentId },
      include: {
        assignment: {
          include: {
            course: true
          }
        }
      },
      orderBy: { submittedAt: 'desc' }
    });

    res.json(submissions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Lấy danh sách bài nộp của một bài tập (giảng viên)
export const getSubmissionsByAssignment = async (req: Request, res: Response) => {
  try {
    const { assignmentId } = req.params;

    const submissions = await prisma.submission.findMany({
      where: { assignmentId },
      include: {
        student: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { submittedAt: 'asc' }
    });

    res.json(submissions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Chấm điểm bài nộp (giảng viên)
export const gradeSubmission = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { score, feedback } = req.body;

    const submission = await prisma.submission.update({
      where: { id },
      data: {
        score,
        feedback,
        status: 'GRADED',
        gradedAt: new Date()
      },
      include: {
        student: {
          select: { id: true, name: true, email: true }
        },
        assignment: true
      }
    });

    res.json(submission);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// ===== SCHEDULE CHANGE =====

// Tạo yêu cầu đổi lịch
export const createScheduleChange = async (req: Request, res: Response) => {
  try {
    const {
      courseId,
      newSchedule,
      newRoom,
      reason
    } = req.body;
    const requesterId = (req as any).user.userId;

    const course = await prisma.course.findUnique({
      where: { id: courseId }
    });

    if (!course) {
      return res.status(404).json({ error: 'Không tìm thấy môn học' });
    }

    const scheduleChange = await prisma.scheduleChange.create({
      data: {
        courseId,
        requesterId,
        currentSchedule: course.schedule,
        newSchedule,
        currentRoom: course.room,
        newRoom,
        reason
      },
      include: {
        course: true,
        requestedBy: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    res.status(201).json(scheduleChange);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Lấy danh sách yêu cầu đổi lịch
export const getScheduleChanges = async (req: Request, res: Response) => {
  try {
    const { status, courseId } = req.query;

    const where: any = {};
    if (status) where.status = status;
    if (courseId) where.courseId = courseId;

    const scheduleChanges = await prisma.scheduleChange.findMany({
      where,
      include: {
        course: true,
        requestedBy: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(scheduleChanges);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Lấy yêu cầu đổi lịch của tôi
export const getMyScheduleChanges = async (req: Request, res: Response) => {
  try {
    const requesterId = (req as any).user.userId;

    const scheduleChanges = await prisma.scheduleChange.findMany({
      where: { requesterId },
      include: {
        course: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(scheduleChanges);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Duyệt yêu cầu đổi lịch (admin)
export const approveScheduleChange = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const approverId = (req as any).user.userId;

    const scheduleChange = await prisma.scheduleChange.findUnique({
      where: { id }
    });

    if (!scheduleChange) {
      return res.status(404).json({ error: 'Không tìm thấy yêu cầu đổi lịch' });
    }

    // Cập nhật lịch của môn học
    await prisma.course.update({
      where: { id: scheduleChange.courseId },
      data: {
        schedule: scheduleChange.newSchedule,
        room: scheduleChange.newRoom
      }
    });

    // Cập nhật trạng thái yêu cầu
    const updated = await prisma.scheduleChange.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedBy: approverId,
        approvedAt: new Date()
      },
      include: {
        course: true,
        requestedBy: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Từ chối yêu cầu đổi lịch (admin)
export const rejectScheduleChange = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const approverId = (req as any).user.userId;

    const updated = await prisma.scheduleChange.update({
      where: { id },
      data: {
        status: 'REJECTED',
        approvedBy: approverId,
        approvedAt: new Date(),
        rejectedReason: reason
      },
      include: {
        course: true,
        requestedBy: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
