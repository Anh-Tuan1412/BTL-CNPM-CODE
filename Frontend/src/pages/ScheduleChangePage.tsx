import React, { useState, useEffect } from 'react';
import axios from '../api/axiosClient';

interface Course {
  id: string;
  code: string;
  name: string;
  schedule: string;
  room?: string;
}

interface ScheduleChange {
  id: string;
  courseId: string;
  currentSchedule: string;
  newSchedule: string;
  currentRoom?: string;
  newRoom?: string;
  reason: string;
  status: string;
  createdAt: string;
  approvedAt?: string;
  rejectedReason?: string;
  course: Course;
}

const ScheduleChangePage: React.FC = () => {
  const [myRegistrations, setMyRegistrations] = useState<any[]>([]);
  const [myScheduleChanges, setMyScheduleChanges] = useState<ScheduleChange[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    courseId: '',
    newSchedule: '',
    newRoom: '',
    reason: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyRegistrations();
    fetchMyScheduleChanges();
  }, []);

  const fetchMyRegistrations = async () => {
    try {
      const response = await axios.get('/registrations/my');
      const approved = response.data.filter((r: any) => r.status === 'APPROVED');
      setMyRegistrations(approved);
      if (approved.length > 0) {
        setFormData(prev => ({ ...prev, courseId: approved[0].courseId }));
      }
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyScheduleChanges = async () => {
    try {
      const response = await axios.get('/schedule-changes/my');
      setMyScheduleChanges(response.data);
    } catch (error) {
      console.error('Error fetching schedule changes:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.newSchedule || !formData.reason) {
      alert('Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      await axios.post('/schedule-changes', formData);
      alert('Gửi yêu cầu đổi lịch thành công! Vui lòng chờ duyệt.');
      setFormData({
        courseId: myRegistrations[0]?.courseId || '',
        newSchedule: '',
        newRoom: '',
        reason: ''
      });
      setShowForm(false);
      fetchMyScheduleChanges();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Gửi yêu cầu thất bại');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Chờ duyệt' },
      APPROVED: { bg: 'bg-green-100', text: 'text-green-800', label: 'Đã duyệt' },
      REJECTED: { bg: 'bg-red-100', text: 'text-red-800', label: 'Bị từ chối' }
    };
    const badge = badges[status as keyof typeof badges] || badges.PENDING;
    return (
      <span className={`px-3 py-1 text-xs rounded ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Yêu cầu đổi lịch học</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          {showForm ? 'Đóng form' : 'Tạo yêu cầu mới'}
        </button>
      </div>

      {/* Request Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Tạo yêu cầu đổi lịch</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Môn học</label>
              <select
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                className="w-full border rounded px-3 py-2"
                required
              >
                {myRegistrations.map((reg) => (
                  <option key={reg.id} value={reg.courseId}>
                    {reg.course.code} - {reg.course.name} (Hiện tại: {reg.course.schedule})
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Lịch học mới đề xuất <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.newSchedule}
                onChange={(e) => setFormData({ ...formData, newSchedule: e.target.value })}
                className="w-full border rounded px-3 py-2"
                placeholder="Ví dụ: T3, T5: 9:00-11:00"
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Phòng học mới (nếu có)
              </label>
              <input
                type="text"
                value={formData.newRoom}
                onChange={(e) => setFormData({ ...formData, newRoom: e.target.value })}
                className="w-full border rounded px-3 py-2"
                placeholder="Ví dụ: A201"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Lý do đổi lịch <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="w-full border rounded px-3 py-2"
                rows={4}
                placeholder="Vui lòng nêu rõ lý do cần đổi lịch học..."
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
              >
                Gửi yêu cầu
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded hover:bg-gray-300"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* My Schedule Change Requests */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          Yêu cầu của tôi ({myScheduleChanges.length})
        </h2>

        {myScheduleChanges.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
            Bạn chưa có yêu cầu đổi lịch nào
          </div>
        ) : (
          <div className="space-y-4">
            {myScheduleChanges.map((change) => (
              <div key={change.id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold">
                      {change.course.code} - {change.course.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      Tạo lúc: {new Date(change.createdAt).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  {getStatusBadge(change.status)}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="border rounded p-3">
                    <p className="text-sm font-medium text-gray-600 mb-2">Lịch hiện tại</p>
                    <p className="font-semibold">{change.currentSchedule}</p>
                    {change.currentRoom && (
                      <p className="text-sm text-gray-600">Phòng: {change.currentRoom}</p>
                    )}
                  </div>

                  <div className="border rounded p-3 bg-blue-50">
                    <p className="text-sm font-medium text-gray-600 mb-2">Lịch mới đề xuất</p>
                    <p className="font-semibold text-blue-700">{change.newSchedule}</p>
                    {change.newRoom && (
                      <p className="text-sm text-gray-600">Phòng: {change.newRoom}</p>
                    )}
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-sm font-medium text-gray-600 mb-1">Lý do:</p>
                  <p className="text-gray-800">{change.reason}</p>
                </div>

                {change.status === 'APPROVED' && change.approvedAt && (
                  <div className="bg-green-50 border border-green-200 rounded p-3">
                    <p className="text-sm text-green-800">
                      ✓ Đã được duyệt lúc {new Date(change.approvedAt).toLocaleString('vi-VN')}
                    </p>
                  </div>
                )}

                {change.status === 'REJECTED' && (
                  <div className="bg-red-50 border border-red-200 rounded p-3">
                    <p className="text-sm font-medium text-red-800 mb-1">
                      ✗ Yêu cầu bị từ chối
                    </p>
                    {change.rejectedReason && (
                      <p className="text-sm text-red-700">Lý do: {change.rejectedReason}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduleChangePage;
