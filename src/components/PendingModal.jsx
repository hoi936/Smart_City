import React from 'react';

const PendingModal = ({ incidents, onClose, onApprove }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-box large">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h3 style={{ margin: 0 }}>Danh sách chờ duyệt</h3>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '18px', cursor: 'pointer' }}>✕</button>
        </div>
        <hr />
        {incidents.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666' }}>Không có báo cáo nào.</p>
        ) : (
          incidents.map(inc => (
            <div key={inc.id} className="incident-card">
              <h4 style={{ margin: '0 0 5px 0', color: '#d32f2f' }}>{inc.asset_name}</h4>
              <p style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Mô tả: {inc.description}</p>
              {inc.image_url && <img src={`http://localhost:5000${inc.image_url}`} alt="Sự cố" className="incident-img" />}
              <button onClick={() => onApprove(inc.id)} className="btn btn-approve">
                ✅ Xác nhận Hỏng & Cập nhật Bản đồ
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PendingModal;