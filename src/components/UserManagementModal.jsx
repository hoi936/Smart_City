import React, { useEffect, useState } from 'react';
import axios from 'axios';

const UserManagementModal = ({ onClose }) => {
  const [pendingUsers, setPendingUsers] = useState([]);

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const fetchPendingUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users/pending');
      console.log("Dữ liệu thực tế từ API:", res.data);

      if (res.data && Array.isArray(res.data)) {
        setPendingUsers(res.data);
      } else {
        setPendingUsers([]);
      }
    } catch (error) {
      console.error("Lỗi lấy danh sách user:", error);
      setPendingUsers([]);
    }
  };

  // FIX: Đổi từ .post sang .put và sửa tham số truyền vào
  const handleApprove = async (id) => {
    try {
      // Phải là .put để khớp với Backend router.put('/:id/approve')
      await axios.put(`http://localhost:5000/api/users/${id}/approve`);
      alert("Đã phê duyệt tài khoản thành công!");
      fetchPendingUsers(); 
    } catch (error) {
      console.error("Lỗi phê duyệt:", error);
      alert("Phê duyệt thất bại!");
    }
  };

  // FIX: Bổ sung hàm Reject để nút Xóa hoạt động
  const handleReject = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn từ chối và xóa tài khoản này?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/users/${id}/reject`);
      alert("Đã từ chối tài khoản!");
      fetchPendingUsers();
    } catch (error) {
      console.error("Lỗi khi xóa:", error);
      alert("Lỗi khi từ chối tài khoản!");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box large">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ margin: 0, color: '#333' }}>👥 Duyệt Tài Khoản Quản Lý</h3>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '18px', cursor: 'pointer' }}>✖</button>
        </div>
        <hr style={{ marginBottom: '15px' }} />
        
        {pendingUsers.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666', padding: '20px 0' }}>Không có tài khoản nào đang chờ duyệt.</p>
        ) : (
          pendingUsers.map(user => (
            <div key={user.id} className="incident-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', marginBottom: '10px', border: '1px solid #eee', borderRadius: '8px' }}>
              <div>
                <h4 style={{ margin: '0 0 5px 0', color: '#1976d2' }}>{user.username}</h4>
                <p style={{ margin: '0', fontSize: '13px', color: '#555' }}>📧 {user.email}</p>
                <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#e65100', fontWeight: 'bold' }}>
                  Vai trò xin cấp: {user.role?.toUpperCase()}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  onClick={() => handleApprove(user.id)} 
                  style={{ padding: '8px 15px', backgroundColor: '#4caf50', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  ✅ Duyệt
                </button>
                <button 
                  onClick={() => handleReject(user.id)} 
                  style={{ padding: '8px 15px', backgroundColor: '#f44336', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  ❌ Xóa
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UserManagementModal;