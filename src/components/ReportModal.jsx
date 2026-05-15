import React, { useState } from 'react';

const ReportModal = ({ asset, username, onClose, onSuccess }) => {
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return alert("Vui lòng tải ảnh lên!");
    
    const formData = new FormData();
    formData.append('asset_id', asset.id);
    formData.append('reporter_username', username);
    formData.append('description', description);
    formData.append('image', image);

    try {
      const res = await fetch('http://localhost:5000/api/incidents', { method: 'POST', body: formData });
      const data = await res.json();
      alert(data.message || "Báo cáo thành công!");
      
      // Chạy hàm onSuccess để cập nhật dữ liệu ở App.jsx mà không làm văng tài khoản
      if (onSuccess) onSuccess(); 
    } catch (err) {
      alert("Lỗi gửi báo cáo!");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h3 style={{ marginTop: 0 }}>Báo cáo sự cố</h3>
        <p style={{ fontSize: '14px', color: '#666' }}>Vị trí: <b>{asset.name}</b></p>
        <form onSubmit={handleSubmit}>
          <textarea 
            placeholder="Mô tả chi tiết..." 
            value={description} onChange={(e) => setDescription(e.target.value)} 
            className="form-select" style={{ height: '80px' }} required 
          />
          <input 
            type="file" accept="image/*" capture="environment" 
            onChange={(e) => setImage(e.target.files[0])} 
            style={{ marginBottom: '20px', width: '100%' }} 
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" className="btn btn-submit">🚀 Gửi báo cáo</button>
            <button type="button" onClick={onClose} className="btn btn-cancel">Hủy</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportModal;