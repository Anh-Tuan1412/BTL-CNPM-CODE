import React, { useState, useEffect } from 'react';
import axios from '../api/axiosClient';

interface Course {
  id: string;
  code: string;
  name: string;
  description?: string;
  credits: number;
  department: string;
  instructor: string;
  maxStudents: number;
  currentStudents: number;
  schedule: string;
  room?: string;
  status: string;
  startDate: string;
  endDate: string;
}

const CourseRegistrationPage: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [myRegistrations, setMyRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: 'OPEN',
    department: ''
  });

  useEffect(() => {
    fetchCourses();
    fetchMyRegistrations();
  }, [filter]);

  const fetchCourses = async () => {
    try {
      const params = new URLSearchParams();
      if (filter.status) params.append('status', filter.status);
      if (filter.department) params.append('department', filter.department);

      const response = await axios.get(`/courses?${params.toString()}`);
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRegistrations = async () => {
    try {
      const response = await axios.get('/registrations/my');
      setMyRegistrations(response.data);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    }
  };

  const handleRegister = async (courseId: string) => {
    try {
      await axios.post('/registrations', { courseId });
      alert('Đăng ký thành công! Vui lòng chờ duyệt.');
      fetchMyRegistrations();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Đăng ký thất bại');
    }
  };

  const handleCancelRegistration = async (registrationId: string) => {
    if (!window.confirm('Bạn có chắc muốn hủy đăng ký?')) return;

    try {
      await axios.delete(`/registrations/${registrationId}`);
      alert('Đã hủy đăng ký thành công');
      fetchMyRegistrations();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Hủy đăng ký thất bại');
    }
  };

  const isRegistered = (courseId: string) => {
    return myRegistrations.some(r => r.courseId === courseId);
  };

  const getRegistrationStatus = (courseId: string) => {
    const registration = myRegistrations.find(r => r.courseId === courseId);
    return registration?.status;
  };

  if (loading) return <div className="flex justify-center p-8">Đang tải...</div>;

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Đăng ký môn học</h1>

      {/* Filter */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Trạng thái</label>
            <select
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              className="w-full border rounded px-3 py-2"
            >
              <option value="">Tất cả</option>
              <option value="OPEN">Đang mở đăng ký</option>
              <option value="ONGOING">Đang diễn ra</option>
              <option value="COMPLETED">Đã kết thúc</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Khoa</label>
            <input
              type="text"
              value={filter.department}
              onChange={(e) => setFilter({ ...filter, department: e.target.value })}
              placeholder="Nhập tên khoa..."
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>
      </div>

      {/* My Registrations */}
      {myRegistrations.length > 0 && (
        <div className="bg-blue-50 p-4 rounded-lg mb-6">
          <h2 className="text-xl font-semibold mb-4">Môn đã đăng ký ({myRegistrations.length})</h2>
          <div className="space-y-2">
            {myRegistrations.map((reg) => (
              <div key={reg.id} className="flex justify-between items-center bg-white p-3 rounded">
                <div>
                  <span className="font-medium">{reg.course.code} - {reg.course.name}</span>
                  <span className={`ml-3 px-2 py-1 text-xs rounded ${
                    reg.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                    reg.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {reg.status === 'APPROVED' ? 'Đã duyệt' :
                     reg.status === 'PENDING' ? 'Chờ duyệt' :
                     reg.status === 'REJECTED' ? 'Bị từ chối' : 'Đã hủy'}
                  </span>
                </div>
                {reg.status !== 'DROPPED' && (
                  <button
                    onClick={() => handleCancelRegistration(reg.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Hủy đăng ký
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Course List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div key={course.id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-bold">{course.code}</h3>
              <span className={`px-2 py-1 text-xs rounded ${
                course.status === 'OPEN' ? 'bg-green-100 text-green-800' :
                course.status === 'ONGOING' ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {course.status === 'OPEN' ? 'Mở đăng ký' :
                 course.status === 'ONGOING' ? 'Đang diễn ra' : 'Đã kết thúc'}
              </span>
            </div>
            
            <h4 className="text-xl font-semibold mb-3">{course.name}</h4>
            
            {course.description && (
              <p className="text-gray-600 text-sm mb-3">{course.description}</p>
            )}
            
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Giảng viên:</span>
                <span className="font-medium">{course.instructor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Số tín chỉ:</span>
                <span className="font-medium">{course.credits}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Khoa:</span>
                <span className="font-medium">{course.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Lịch học:</span>
                <span className="font-medium">{course.schedule}</span>
              </div>
              {course.room && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Phòng:</span>
                  <span className="font-medium">{course.room}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Số lượng:</span>
                <span className="font-medium">
                  {course.currentStudents}/{course.maxStudents}
                </span>
              </div>
            </div>

            {isRegistered(course.id) ? (
              <div className="text-center py-2 bg-gray-100 rounded">
                Trạng thái: {
                  getRegistrationStatus(course.id) === 'APPROVED' ? 'Đã duyệt' :
                  getRegistrationStatus(course.id) === 'PENDING' ? 'Chờ duyệt' :
                  'Đã hủy'
                }
              </div>
            ) : (
              <button
                onClick={() => handleRegister(course.id)}
                disabled={course.status !== 'OPEN' || course.currentStudents >= course.maxStudents}
                className={`w-full py-2 rounded font-medium ${
                  course.status === 'OPEN' && course.currentStudents < course.maxStudents
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {course.currentStudents >= course.maxStudents ? 'Đã đủ sinh viên' : 'Đăng ký'}
              </button>
            )}
          </div>
        ))}
      </div>

      {courses.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          Không tìm thấy môn học nào
        </div>
      )}
    </div>
  );
};

export default CourseRegistrationPage;
