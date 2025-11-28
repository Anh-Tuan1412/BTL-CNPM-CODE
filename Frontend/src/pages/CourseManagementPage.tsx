import React, { useState, useEffect } from 'react';
import axios from '../api/axiosClient';

interface Student {
  id: string;
  name: string;
  email: string;
}

interface Registration {
  id: string;
  studentId: string;
  courseId: string;
  status: string;
  student: Student;
  createdAt: string;
}

interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  maxScore: number;
  fileUrl?: string;
  _count?: {
    submissions: number;
  };
}

interface ScheduleChange {
  id: string;
  currentSchedule: string;
  newSchedule: string;
  currentRoom: string;
  newRoom: string;
  reason: string;
  status: string;
  requestedBy: {
    name: string;
    email: string;
  };
  createdAt: string;
}

interface Submission {
  id: string;
  student: {
    name: string;
    email: string;
  };
  content: string;
  fileUrl: string;
  submittedAt: string;
  status: string;
  score: number;
  feedback: string;
}

interface Course {
  id: string;
  code: string;
  name: string;
  registrations: Registration[];
  assignments: Assignment[];
  _count: {
    registrations: number;
  };
}

const CourseManagementPage: React.FC = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [scheduleChanges, setScheduleChanges] = useState<ScheduleChange[]>([]);
  const [activeTab, setActiveTab] = useState<'registrations' | 'assignments' | 'schedule'>('registrations');
  
  // Assignment & Submission states
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    dueDate: '',
    maxScore: 10,
    fileUrl: ''
  });
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);
  const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [gradingSubmission, setGradingSubmission] = useState<{id: string, score: number, feedback: string} | null>(null);

  // Create Course states
  const [showCreateCourseForm, setShowCreateCourseForm] = useState(false);
  const [newCourse, setNewCourse] = useState({
    code: '',
    name: '',
    description: '',
    credits: 3,
    department: '',
    instructor: '',
    maxStudents: 50,
    schedule: '',
    room: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      fetchCourseDetails(selectedCourseId);
      fetchScheduleChanges(selectedCourseId);
      setSelectedAssignmentId(null); // Reset selected assignment when changing course
    }
  }, [selectedCourseId]);

  useEffect(() => {
    if (selectedAssignmentId) {
      fetchSubmissions(selectedAssignmentId);
    }
  }, [selectedAssignmentId]);

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/courses');
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseDetails = async (courseId: string) => {
    try {
      const response = await axios.get(`/courses/${courseId}`);
      setRegistrations(response.data.registrations);
      setAssignments(response.data.assignments || []);
    } catch (error) {
      console.error('Error fetching course details:', error);
    }
  };

  const fetchScheduleChanges = async (courseId: string) => {
    try {
      const response = await axios.get(`/schedule-changes?courseId=${courseId}`);
      setScheduleChanges(response.data);
    } catch (error) {
      console.error('Error fetching schedule changes:', error);
    }
  };

  const fetchSubmissions = async (assignmentId: string) => {
    try {
      const response = await axios.get(`/submissions/assignment/${assignmentId}`);
      setSubmissions(response.data);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const handleApprove = async (registrationId: string) => {
    try {
      await axios.put(`/registrations/${registrationId}/approve`);
      alert('Đã duyệt đăng ký thành công');
      if (selectedCourseId) {
        fetchCourseDetails(selectedCourseId);
      }
    } catch (error: any) {
      alert(error.response?.data?.error || 'Duyệt thất bại');
    }
  };

  const handleApproveSchedule = async (id: string) => {
    try {
      await axios.put(`/schedule-changes/${id}/approve`);
      alert('Đã duyệt yêu cầu đổi lịch');
      if (selectedCourseId) fetchScheduleChanges(selectedCourseId);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Thất bại');
    }
  };

  const handleRejectSchedule = async (id: string) => {
    const reason = prompt('Nhập lý do từ chối:');
    if (!reason) return;
    try {
      await axios.put(`/schedule-changes/${id}/reject`, { reason });
      alert('Đã từ chối yêu cầu đổi lịch');
      if (selectedCourseId) fetchScheduleChanges(selectedCourseId);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Thất bại');
    }
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;

    try {
      if (editingAssignmentId) {
        await axios.put(`/assignments/${editingAssignmentId}`, newAssignment);
        alert('Cập nhật bài tập thành công');
      } else {
        await axios.post('/assignments', {
          ...newAssignment,
          courseId: selectedCourseId
        });
        alert('Tạo bài tập thành công');
      }
      setShowAssignmentForm(false);
      setEditingAssignmentId(null);
      setNewAssignment({ title: '', description: '', dueDate: '', maxScore: 10, fileUrl: '' });
      fetchCourseDetails(selectedCourseId);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Lưu bài tập thất bại');
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa bài tập này?')) return;
    try {
      await axios.delete(`/assignments/${id}`);
      alert('Đã xóa bài tập');
      if (selectedCourseId) fetchCourseDetails(selectedCourseId);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Xóa thất bại');
    }
  };

  const startEditing = (assignment: Assignment) => {
    setNewAssignment({
      title: assignment.title,
      description: assignment.description,
      dueDate: new Date(assignment.dueDate).toISOString().slice(0, 16),
      maxScore: assignment.maxScore,
      fileUrl: assignment.fileUrl || ''
    });
    setEditingAssignmentId(assignment.id);
    setShowAssignmentForm(true);
  };

  const handleGradeSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;

    try {
      await axios.put(`/submissions/${gradingSubmission.id}/grade`, {
        score: gradingSubmission.score,
        feedback: gradingSubmission.feedback
      });
      alert('Chấm điểm thành công');
      setGradingSubmission(null);
      if (selectedAssignmentId) fetchSubmissions(selectedAssignmentId);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Chấm điểm thất bại');
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/courses', newCourse);
      alert('Tạo môn học thành công');
      setShowCreateCourseForm(false);
      setNewCourse({
        code: '',
        name: '',
        description: '',
        credits: 3,
        department: '',
        instructor: '',
        maxStudents: 50,
        schedule: '',
        room: '',
        startDate: '',
        endDate: ''
      });
      fetchCourses();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Tạo môn học thất bại');
    }
  };

  if (loading) return <div className="flex justify-center p-8">Đang tải...</div>;

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Quản lý môn học</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Course List */}
        <div className="md:col-span-1 bg-white p-4 rounded-lg shadow h-fit">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Danh sách môn học</h2>
            {(user.role === 'ADMIN' || user.role === 'MENTOR') && (
              <button
                onClick={() => setShowCreateCourseForm(true)}
                className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
              >
                + Thêm môn học
              </button>
            )}
          </div>
          <div className="space-y-2">
            {courses.map(course => (
              <div 
                key={course.id}
                onClick={() => setSelectedCourseId(course.id)}
                className={`p-3 rounded cursor-pointer border transition-colors ${
                  selectedCourseId === course.id 
                    ? 'bg-blue-50 border-blue-500' 
                    : 'hover:bg-gray-50 border-gray-200'
                }`}
              >
                <div className="font-medium">{course.code} - {course.name}</div>
                <div className="text-sm text-gray-500">
                  {course._count?.registrations || 0} đăng ký
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Details Section */}
        <div className="md:col-span-2 bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">
            {selectedCourseId 
              ? `Chi tiết: ${courses.find(c => c.id === selectedCourseId)?.name}`
              : 'Chọn một môn học để xem chi tiết'
            }
          </h2>

          {selectedCourseId && (
            <>
              {/* Tabs */}
              <div className="flex border-b mb-4">
                <button
                  className={`py-2 px-4 font-medium ${activeTab === 'registrations' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setActiveTab('registrations')}
                >
                  Danh sách đăng ký
                </button>
                <button
                  className={`py-2 px-4 font-medium ${activeTab === 'assignments' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setActiveTab('assignments')}
                >
                  Bài tập
                </button>
                <button
                  className={`py-2 px-4 font-medium ${activeTab === 'schedule' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setActiveTab('schedule')}
                >
                  Đổi lịch
                </button>
              </div>

              {/* Registrations Tab */}
              {activeTab === 'registrations' && (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sinh viên</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày đăng ký</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {registrations.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-4 text-center text-gray-500">Chưa có đăng ký nào</td>
                        </tr>
                      ) : (
                        registrations.map(reg => (
                          <tr key={reg.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{reg.student.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{reg.student.email}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(reg.createdAt).toLocaleDateString('vi-VN')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                reg.status === 'APPROVED' 
                                  ? 'bg-green-100 text-green-800' 
                                  : reg.status === 'PENDING'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {reg.status === 'APPROVED' ? 'Đã duyệt' : reg.status === 'PENDING' ? 'Chờ duyệt' : 'Đã hủy'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              {reg.status === 'PENDING' && (
                                <button
                                  onClick={() => handleApprove(reg.id)}
                                  className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded transition-colors"
                                >
                                  Duyệt
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Assignments Tab */}
              {activeTab === 'assignments' && (
                <div>
                  {!selectedAssignmentId ? (
                    <>
                      <div className="flex justify-end mb-4">
                        <button
                          onClick={() => {
                            setShowAssignmentForm(!showAssignmentForm);
                            setEditingAssignmentId(null);
                            setNewAssignment({ title: '', description: '', dueDate: '', maxScore: 10, fileUrl: '' });
                          }}
                          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                        >
                          {showAssignmentForm ? 'Hủy' : 'Tạo bài tập mới'}
                        </button>
                      </div>

                      {showAssignmentForm && (
                        <form onSubmit={handleSaveAssignment} className="bg-gray-50 p-4 rounded mb-4 border">
                          <h3 className="font-bold mb-4">{editingAssignmentId ? 'Cập nhật bài tập' : 'Tạo bài tập mới'}</h3>
                          <div className="grid grid-cols-1 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề</label>
                              <input
                                type="text"
                                required
                                className="w-full p-2 border rounded"
                                value={newAssignment.title}
                                onChange={e => setNewAssignment({...newAssignment, title: e.target.value})}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                              <textarea
                                required
                                className="w-full p-2 border rounded"
                                rows={3}
                                value={newAssignment.description}
                                onChange={e => setNewAssignment({...newAssignment, description: e.target.value})}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Link tài liệu (tùy chọn)</label>
                              <input
                                type="url"
                                className="w-full p-2 border rounded"
                                value={newAssignment.fileUrl}
                                onChange={e => setNewAssignment({...newAssignment, fileUrl: e.target.value})}
                                placeholder="https://example.com/file.pdf"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Hạn nộp</label>
                                <input
                                  type="datetime-local"
                                  required
                                  className="w-full p-2 border rounded"
                                  value={newAssignment.dueDate}
                                  onChange={e => setNewAssignment({...newAssignment, dueDate: e.target.value})}
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Điểm tối đa</label>
                                <input
                                  type="number"
                                  required
                                  min="0"
                                  max="10"
                                  className="w-full p-2 border rounded"
                                  value={newAssignment.maxScore}
                                  onChange={e => setNewAssignment({...newAssignment, maxScore: parseInt(e.target.value)})}
                                />
                              </div>
                            </div>
                            <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-fit">
                              Lưu bài tập
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="space-y-4">
                        {assignments.length === 0 ? (
                          <div className="text-center text-gray-500 py-8">Chưa có bài tập nào</div>
                        ) : (
                          assignments.map(assignment => (
                            <div key={assignment.id} className="border rounded p-4 hover:bg-gray-50">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h3 className="font-bold text-lg">{assignment.title}</h3>
                                  <p className="text-gray-600 mt-1">{assignment.description}</p>
                                  {assignment.fileUrl && (
                                    <a href={assignment.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 text-sm block mt-1 hover:underline">
                                      Xem tài liệu đính kèm
                                    </a>
                                  )}
                                  <div className="text-sm text-gray-500 mt-2">
                                    Hạn nộp: {new Date(assignment.dueDate).toLocaleString('vi-VN')} | 
                                    Điểm tối đa: {assignment.maxScore}
                                  </div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                  <div className="text-sm bg-gray-100 px-3 py-1 rounded">
                                    {assignment._count?.submissions || 0} bài nộp
                                  </div>
                                  <div className="flex gap-2">
                                    <button 
                                      onClick={() => startEditing(assignment)}
                                      className="text-indigo-600 hover:underline text-sm"
                                    >
                                      Sửa
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteAssignment(assignment.id)}
                                      className="text-red-600 hover:underline text-sm"
                                    >
                                      Xóa
                                    </button>
                                  </div>
                                  <button 
                                    onClick={() => setSelectedAssignmentId(assignment.id)}
                                    className="text-blue-600 hover:underline text-sm"
                                  >
                                    Xem bài nộp
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </>
                  ) : (
                    <div>
                      <button 
                        onClick={() => setSelectedAssignmentId(null)}
                        className="mb-4 text-blue-600 hover:underline flex items-center"
                      >
                        ← Quay lại danh sách bài tập
                      </button>
                      
                      <h3 className="font-bold text-lg mb-4">Danh sách bài nộp</h3>
                      
                      {submissions.length === 0 ? (
                        <div className="text-center text-gray-500">Chưa có bài nộp nào</div>
                      ) : (
                        <div className="space-y-4">
                          {submissions.map(sub => (
                            <div key={sub.id} className="border p-4 rounded bg-gray-50">
                              <div className="flex justify-between">
                                <div>
                                  <div className="font-bold">{sub.student.name}</div>
                                  <div className="text-sm text-gray-500">{sub.student.email}</div>
                                  <div className="mt-2">{sub.content}</div>
                                  {sub.fileUrl && (
                                    <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 text-sm block mt-1">
                                      Xem file đính kèm
                                    </a>
                                  )}
                                  <div className="text-xs text-gray-400 mt-2">
                                    Nộp lúc: {new Date(sub.submittedAt).toLocaleString('vi-VN')}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className={`text-sm font-bold mb-2 ${
                                    sub.status === 'LATE' ? 'text-red-600' : 'text-green-600'
                                  }`}>
                                    {sub.status === 'LATE' ? 'Nộp trễ' : 'Đúng hạn'}
                                  </div>
                                  
                                  {sub.score !== null ? (
                                    <div className="bg-white p-2 rounded border">
                                      <div className="font-bold text-lg text-blue-600">{sub.score}/10</div>
                                      {sub.feedback && <div className="text-sm text-gray-600 mt-1">{sub.feedback}</div>}
                                      <button 
                                        onClick={() => setGradingSubmission({ id: sub.id, score: sub.score, feedback: sub.feedback })}
                                        className="text-xs text-gray-400 underline mt-1"
                                      >
                                        Sửa điểm
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => setGradingSubmission({ id: sub.id, score: 0, feedback: '' })}
                                      className="bg-indigo-600 text-white px-3 py-1 rounded text-sm hover:bg-indigo-700"
                                    >
                                      Chấm điểm
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Grading Modal */}
                      {gradingSubmission && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                          <div className="bg-white p-6 rounded-lg w-96">
                            <h3 className="font-bold text-lg mb-4">Chấm điểm</h3>
                            <form onSubmit={handleGradeSubmission}>
                              <div className="mb-4">
                                <label className="block text-sm font-medium mb-1">Điểm số (0-10)</label>
                                <input
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  required
                                  className="w-full p-2 border rounded"
                                  value={gradingSubmission.score}
                                  onChange={e => setGradingSubmission({...gradingSubmission, score: parseFloat(e.target.value)})}
                                />
                              </div>
                              <div className="mb-4">
                                <label className="block text-sm font-medium mb-1">Nhận xét</label>
                                <textarea
                                  className="w-full p-2 border rounded"
                                  rows={3}
                                  value={gradingSubmission.feedback}
                                  onChange={e => setGradingSubmission({...gradingSubmission, feedback: e.target.value})}
                                />
                              </div>
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setGradingSubmission(null)}
                                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                                >
                                  Hủy
                                </button>
                                <button
                                  type="submit"
                                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                  Lưu
                                </button>
                              </div>
                            </form>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Schedule Changes Tab */}
              {activeTab === 'schedule' && (
                <div>
                  <h3 className="font-bold text-lg mb-4">Yêu cầu đổi lịch</h3>
                  {scheduleChanges.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">Không có yêu cầu nào</div>
                  ) : (
                    <div className="space-y-4">
                      {scheduleChanges.map(change => (
                        <div key={change.id} className="border p-4 rounded bg-white shadow-sm">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-bold text-gray-800">Yêu cầu từ: {change.requestedBy.name}</div>
                              <div className="text-sm text-gray-500 mb-2">{new Date(change.createdAt).toLocaleString('vi-VN')}</div>
                              
                              <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                                <div>
                                  <span className="font-semibold">Lịch cũ:</span> {change.currentSchedule}
                                  <br/>
                                  <span className="font-semibold">Phòng cũ:</span> {change.currentRoom}
                                </div>
                                <div className="text-blue-600">
                                  <span className="font-semibold">Lịch mới:</span> {change.newSchedule}
                                  <br/>
                                  <span className="font-semibold">Phòng mới:</span> {change.newRoom}
                                </div>
                              </div>
                              
                              <div className="mt-2 bg-gray-50 p-2 rounded text-sm">
                                <span className="font-semibold">Lý do:</span> {change.reason}
                              </div>
                            </div>
                            
                            <div className="flex flex-col items-end gap-2">
                              <span className={`px-2 py-1 text-xs font-bold rounded ${
                                change.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                change.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                                {change.status === 'APPROVED' ? 'Đã duyệt' : 
                                 change.status === 'REJECTED' ? 'Đã từ chối' : 'Chờ duyệt'}
                              </span>
                              
                              {change.status === 'PENDING' && (
                                <div className="flex gap-2 mt-2">
                                  <button
                                    onClick={() => handleRejectSchedule(change.id)}
                                    className="px-3 py-1 text-xs bg-red-50 text-red-600 rounded hover:bg-red-100"
                                  >
                                    Từ chối
                                  </button>
                                  <button
                                    onClick={() => handleApproveSchedule(change.id)}
                                    className="px-3 py-1 text-xs bg-green-50 text-green-600 rounded hover:bg-green-100"
                                  >
                                    Duyệt
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Create Course Modal */}
      {showCreateCourseForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-[600px] max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-xl mb-4">Tạo môn học mới</h3>
            <form onSubmit={handleCreateCourse}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Mã môn học</label>
                  <input
                    type="text"
                    required
                    className="w-full p-2 border rounded"
                    value={newCourse.code}
                    onChange={e => setNewCourse({...newCourse, code: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Tên môn học</label>
                  <input
                    type="text"
                    required
                    className="w-full p-2 border rounded"
                    value={newCourse.name}
                    onChange={e => setNewCourse({...newCourse, name: e.target.value})}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Mô tả</label>
                  <textarea
                    className="w-full p-2 border rounded"
                    rows={3}
                    value={newCourse.description}
                    onChange={e => setNewCourse({...newCourse, description: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Số tín chỉ</label>
                  <input
                    type="number"
                    required
                    className="w-full p-2 border rounded"
                    value={newCourse.credits}
                    onChange={e => setNewCourse({...newCourse, credits: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Khoa</label>
                  <input
                    type="text"
                    required
                    className="w-full p-2 border rounded"
                    value={newCourse.department}
                    onChange={e => setNewCourse({...newCourse, department: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Giảng viên</label>
                  <input
                    type="text"
                    required
                    className="w-full p-2 border rounded"
                    value={newCourse.instructor}
                    onChange={e => setNewCourse({...newCourse, instructor: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Số lượng tối đa</label>
                  <input
                    type="number"
                    required
                    className="w-full p-2 border rounded"
                    value={newCourse.maxStudents}
                    onChange={e => setNewCourse({...newCourse, maxStudents: parseInt(e.target.value)})}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Lịch học</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: T2, T4: 7:00-9:00"
                    className="w-full p-2 border rounded"
                    value={newCourse.schedule}
                    onChange={e => setNewCourse({...newCourse, schedule: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phòng học</label>
                  <input
                    type="text"
                    required
                    className="w-full p-2 border rounded"
                    value={newCourse.room}
                    onChange={e => setNewCourse({...newCourse, room: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Ngày bắt đầu</label>
                  <input
                    type="date"
                    required
                    className="w-full p-2 border rounded"
                    value={newCourse.startDate}
                    onChange={e => setNewCourse({...newCourse, startDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Ngày kết thúc</label>
                  <input
                    type="date"
                    required
                    className="w-full p-2 border rounded"
                    value={newCourse.endDate}
                    onChange={e => setNewCourse({...newCourse, endDate: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateCourseForm(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Tạo môn học
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseManagementPage;
