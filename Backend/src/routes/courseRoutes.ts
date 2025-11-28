import express from 'express';
import {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  registerCourse,
  getMyRegistrations,
  cancelRegistration,
  approveRegistration,
  createAssignment,
  getAssignmentsByCourse,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
  getMySubmissions,
  getSubmissionsByAssignment,
  gradeSubmission,
  createScheduleChange,
  getScheduleChanges,
  getMyScheduleChanges,
  approveScheduleChange,
  rejectScheduleChange
} from '../controllers/courseController';
import { authenticateToken as authenticate } from '../middlewares/authMiddleware';

const router = express.Router();

// Course routes
router.get('/courses', authenticate, getAllCourses);
router.get('/courses/:id', authenticate, getCourseById);
router.post('/courses', authenticate, createCourse);
router.put('/courses/:id', authenticate, updateCourse);
router.delete('/courses/:id', authenticate, deleteCourse);

// Registration routes
router.post('/registrations', authenticate, registerCourse);
router.get('/registrations/my', authenticate, getMyRegistrations);
router.delete('/registrations/:id', authenticate, cancelRegistration);
router.put('/registrations/:id/approve', authenticate, approveRegistration);

// Assignment routes
router.post('/assignments', authenticate, createAssignment);
router.get('/assignments/course/:courseId', authenticate, getAssignmentsByCourse);
router.put('/assignments/:id', authenticate, updateAssignment);
router.delete('/assignments/:id', authenticate, deleteAssignment);

// Submission routes
router.post('/submissions', authenticate, submitAssignment);
router.get('/submissions/my', authenticate, getMySubmissions);
router.get('/submissions/assignment/:assignmentId', authenticate, getSubmissionsByAssignment);
router.put('/submissions/:id/grade', authenticate, gradeSubmission);

// Schedule change routes
router.post('/schedule-changes', authenticate, createScheduleChange);
router.get('/schedule-changes', authenticate, getScheduleChanges);
router.get('/schedule-changes/my', authenticate, getMyScheduleChanges);
router.put('/schedule-changes/:id/approve', authenticate, approveScheduleChange);
router.put('/schedule-changes/:id/reject', authenticate, rejectScheduleChange);

export default router;
