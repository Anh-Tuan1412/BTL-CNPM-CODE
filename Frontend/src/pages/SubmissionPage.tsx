import React, { useState, useEffect } from 'react';
import axios from '../api/axiosClient';

interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  dueDate: string;
  maxScore: number;
  fileUrl?: string;
  course?: {
    code: string;
    name: string;
  };
}

interface Submission {
  id: string;
  assignmentId: string;
  content?: string;
  fileUrl?: string;
  score?: number;
  feedback?: string;
  status: string;
  submittedAt: string;
  gradedAt?: string;
  assignment: Assignment;
}

const SubmissionPage: React.FC = () => {
  const [myRegistrations, setMyRegistrations] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [mySubmissions, setMySubmissions] = useState<Submission[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissionForm, setSubmissionForm] = useState({
    content: '',
    fileUrl: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyRegistrations();
    fetchMySubmissions();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchAssignments(selectedCourse);
    }
  }, [selectedCourse]);

  const fetchMyRegistrations = async () => {
    try {
      const response = await axios.get('/registrations/my');
      const approved = response.data.filter((r: any) => r.status === 'APPROVED');
      setMyRegistrations(approved);
      if (approved.length > 0) {
        setSelectedCourse(approved[0].courseId);
      }
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignments = async (courseId: string) => {
    try {
      const response = await axios.get(`/assignments/course/${courseId}`);
      setAssignments(response.data);
    } catch (error) {
      console.error('Error fetching assignments:', error);
    }
  };

  const fetchMySubmissions = async () => {
    try {
      const response = await axios.get('/submissions/my');
      setMySubmissions(response.data);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    try {
      await axios.post('/submissions', {
        assignmentId: selectedAssignment.id,
        content: submissionForm.content,
        fileUrl: submissionForm.fileUrl
      });
      alert('Nộp bài thành công!');
      setSubmissionForm({ content: '', fileUrl: '' });
      setSelectedAssignment(null);
      fetchMySubmissions();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Nộp bài thất bại');
    }
  };

  const getSubmissionForAssignment = (assignmentId: string) => {
    return mySubmissions.find(s => s.assignmentId === assignmentId);
  };

  const isLate = (dueDate: string) => {
    return new Date() > new Date(dueDate);
  };

  if (loading) return <div className="flex justify-center p-8">Đang tải...</div>;

  if (myRegistrations.length === 0) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Bạn chưa đăng ký môn học nào.</p>
          <a href="/course-registration" className="text-blue-600 hover:underline mt-2 inline-block">
            Đi đến trang đăng ký môn học
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Nộp bài tập</h1>

      {/* Course Selection */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <label className="block text-sm font-medium mb-2">Chọn môn học</label>
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="w-full border rounded px-3 py-2"
        >
          {myRegistrations.map((reg) => (
            <option key={reg.id} value={reg.courseId}>
              {reg.course.code} - {reg.course.name}
            </option>
          ))}
        </select>
      </div>

      {/* Assignments List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">Danh sách bài tập</h2>
          <div className="space-y-4">
            {assignments.map((assignment) => {
              const submission = getSubmissionForAssignment(assignment.id);
              const late = isLate(assignment.dueDate);

              return (
                <div key={assignment.id} className="bg-white rounded-lg shadow p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold">{assignment.title}</h3>
                    {late && !submission && (
                      <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded">
                        Quá hạn
                      </span>
                    )}
                  </div>

                  <p className="text-gray-600 text-sm mb-3">{assignment.description}</p>

                  <div className="space-y-1 text-sm mb-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Hạn nộp:</span>
                      <span className="font-medium">
                        {new Date(assignment.dueDate).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Điểm tối đa:</span>
                      <span className="font-medium">{assignment.maxScore}</span>
                    </div>
                  </div>

                  {assignment.fileUrl && (
                    <a
                      href={assignment.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm block mb-3"
                    >
                      📎 Tải file đề bài
                    </a>
                  )}

                  {submission ? (
                    <div className="border-t pt-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">Trạng thái:</span>
                        <span className={`px-2 py-1 text-xs rounded ${
                          submission.status === 'GRADED' ? 'bg-green-100 text-green-800' :
                          submission.status === 'LATE' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {submission.status === 'GRADED' ? 'Đã chấm điểm' :
                           submission.status === 'LATE' ? 'Nộp trễ' : 'Đã nộp'}
                        </span>
                      </div>
                      {submission.score !== null && submission.score !== undefined && (
                        <div className="text-sm mb-1">
                          <span className="text-gray-600">Điểm: </span>
                          <span className="font-bold text-lg text-green-600">
                            {submission.score}/{assignment.maxScore}
                          </span>
                        </div>
                      )}
                      {submission.feedback && (
                        <div className="text-sm">
                          <span className="text-gray-600">Nhận xét: </span>
                          <p className="text-gray-800 mt-1">{submission.feedback}</p>
                        </div>
                      )}
                      <button
                        onClick={() => {
                          setSelectedAssignment(assignment);
                          setSubmissionForm({
                            content: submission.content || '',
                            fileUrl: submission.fileUrl || ''
                          });
                        }}
                        className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Nộp lại
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setSelectedAssignment(assignment)}
                      className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                    >
                      Nộp bài
                    </button>
                  )}
                </div>
              );
            })}

            {assignments.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                Chưa có bài tập nào
              </div>
            )}
          </div>
        </div>

        {/* Submission Form */}
        <div>
          {selectedAssignment ? (
            <div className="bg-white rounded-lg shadow p-6 sticky top-6">
              <h2 className="text-xl font-semibold mb-4">
                Nộp bài: {selectedAssignment.title}
              </h2>

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                    Nội dung bài làm
                  </label>
                  <textarea
                    value={submissionForm.content}
                    onChange={(e) => setSubmissionForm({
                      ...submissionForm,
                      content: e.target.value
                    })}
                    rows={10}
                    className="w-full border rounded px-3 py-2"
                    placeholder="Nhập nội dung bài làm..."
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                    Link file nộp bài (nếu có)
                  </label>
                  <input
                    type="url"
                    value={submissionForm.fileUrl}
                    onChange={(e) => setSubmissionForm({
                      ...submissionForm,
                      fileUrl: e.target.value
                    })}
                    className="w-full border rounded px-3 py-2"
                    placeholder="https://..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Có thể upload file lên Google Drive, Dropbox... rồi dán link vào đây
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                  >
                    Nộp bài
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAssignment(null);
                      setSubmissionForm({ content: '', fileUrl: '' });
                    }}
                    className="px-6 bg-gray-200 text-gray-700 py-2 rounded hover:bg-gray-300"
                  >
                    Hủy
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-6 text-center text-gray-500">
              Chọn một bài tập để nộp bài
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubmissionPage;
