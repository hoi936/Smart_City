import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import './App.css'; 
import UserManagementModal from './components/UserManagementModal';
import { getCustomIcon } from './utils/mapIcons';
import ReportModal from './components/ReportModal';
import PendingModal from './components/PendingModal';

// --- DATA ĐỊA GIỚI HÀNH CHÍNH ---
const LOCATION_DATA = {
  "Đà Nẵng": {
    center: [16.0544, 108.2022], zoom: 12,
    districts: {
      "Hải Châu": { center: [16.0472, 108.2228], zoom: 14, wards: ["Bình Hiên", "Bình Thuận", "Hải Châu I", "Hải Châu II", "Hòa Cường Bắc", "Hòa Cường Nam", "Hòa Thuận Đông", "Hòa Thuận Tây", "Nam Dương", "Phước Ninh", "Thạch Thang", "Thanh Bình", "Thuận Phước"] },
      "Thanh Khê": { center: [16.0645, 108.1945], zoom: 14, wards: ["An Khê", "Chính Gián", "Hòa Khê", "Tam Thuận", "Tân Chính", "Thạc Gián", "Thanh Khê Đông", "Thanh Khê Tây", "Vĩnh Trung", "Xuân Hà"] },
      "Sơn Trà": { center: [16.0900, 108.2450], zoom: 14, wards: ["An Hải Bắc", "An Hải Đông", "An Hải Tây", "Mân Thái", "Nại Hiên Đông", "Phước Mỹ", "Thọ Quang"] },
      "Ngũ Hành Sơn": { center: [16.0150, 108.2550], zoom: 14, wards: ["Hòa Hải", "Hòa Quý", "Khuê Mỹ", "Mỹ An"] },
      "Liên Chiểu": { center: [16.0963, 108.1360], zoom: 14, wards: ["Hòa Hiệp Bắc", "Hòa Hiệp Nam", "Hòa Khánh Bắc", "Hòa Khánh Nam", "Hòa Minh"] },
      "Cẩm Lệ": { center: [16.0150, 108.1950], zoom: 14, wards: ["Hòa An", "Hòa Phát", "Hòa Thọ Đông", "Hòa Thọ Tây", "Hòa Xuân", "Khuê Trung"] },
      "Hòa Vang": { center: [15.9850, 108.1150], zoom: 13, wards: ["Hòa Bắc", "Hòa Châu", "Hòa Khương", "Hòa Liên", "Hòa Nhơn", "Hòa Ninh", "Hòa Phong", "Hòa Phú", "Hòa Phước", "Hòa Sơn", "Hòa Tiến"] },
      "Hoàng Sa": { center: [16.5000, 112.0000], zoom: 9, wards: ["Huyện đảo Hoàng Sa"] }
    }
  }
};

// Component điều hướng camera
function MapController({ targetPos, zoomLevel }) {
  const map = useMap();
  useEffect(() => {
    if (targetPos) {
      map.flyTo(targetPos, zoomLevel, { duration: 1.5 }); 
    }
  }, [targetPos, zoomLevel, map]);
  return null;
}

// Component theo dõi mức độ zoom của người dùng
function ZoomTracker({ onZoomChange }) {
  const map = useMapEvents({
    zoomend: () => {
      onZoomChange(map.getZoom());
    }
  });
  return null;
}

function App() {
  const [showUserManagement, setShowUserManagement] = useState(false);
  const [assets, setAssets] = useState([]);
  const [reportingAsset, setReportingAsset] = useState(null);
  const [showPending, setShowPending] = useState(false);
  const [pendingIncidents, setPendingIncidents] = useState([]);
  const [isAIEnabled, setIsAIEnabled] = useState(false);
  
  const [showListView, setShowListView] = useState(false); 
  const [selectedLayer, setSelectedLayer] = useState('Tất cả');
  const [selectedStatus, setSelectedStatus] = useState('Tất cả');
  const [selectedDistrict, setSelectedDistrict] = useState('Tất cả');
  const [selectedWard, setSelectedWard] = useState('Tất cả');
  
  const [mapTarget, setMapTarget] = useState([16.0748, 108.1497]); 
  const [mapZoom, setMapZoom] = useState(14);
  const [currentZoomLevel, setCurrentZoomLevel] = useState(14);
  const [selectedAssetId, setSelectedAssetId] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole'); 
  const username = localStorage.getItem('username');
  const isManager = userRole === 'manager' || userRole === 'admin';

  useEffect(() => {
    if (!token) return navigate('/login');
    if (isManager) {
      fetch('http://localhost:5000/api/incidents/ai-status', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => setIsAIEnabled(data.isAIEnabled))
        .catch(err => console.error(err));
    }
  }, [token, navigate, isManager]);

  const loadAssets = async () => {
    try {
      const queryParams = new URLSearchParams({
        layer: selectedLayer, status: selectedStatus, district: selectedDistrict
      }).toString();
      const res = await fetch(`http://localhost:5000/api/assets?${queryParams}`);
      setAssets(await res.json());
    } catch (error) { console.error("Lỗi lấy dữ liệu:", error); }
  };

  useEffect(() => {
    loadAssets();
  }, [selectedLayer, selectedStatus, selectedDistrict]);

  const handleLogout = () => { localStorage.clear(); navigate('/login'); };

  const loadPendingIncidents = async () => {
    setShowPending(true);
    const res = await fetch('http://localhost:5000/api/incidents/pending');
    setPendingIncidents(await res.json());
  };

  const handleApproveIncident = async (incidentId) => {
    await fetch(`http://localhost:5000/api/incidents/${incidentId}/approve`, { method: 'PUT' });
    alert("Đã duyệt sự cố!");
    loadPendingIncidents();
    loadAssets(); 
  };

  const handleDirectStatusChange = async (assetId, newStatus) => {
    await fetch(`http://localhost:5000/api/assets/${assetId}/status`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus })
    });
    setAssets([...assets.map(a => a.id === assetId ? { ...a, status: newStatus } : a)]);
  };

  const toggleAI = async () => {
    const newState = !isAIEnabled;
    setIsAIEnabled(newState); 
    await fetch('http://localhost:5000/api/incidents/toggle-ai', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled: newState })
    });
  };

  const handleDistrictChange = (e) => {
    const district = e.target.value;
    setSelectedDistrict(district);
    setSelectedWard('Tất cả'); 
    setSelectedAssetId(null);
    if (district !== 'Tất cả' && LOCATION_DATA["Đà Nẵng"].districts[district]) {
      setMapTarget(LOCATION_DATA["Đà Nẵng"].districts[district].center);
      setMapZoom(LOCATION_DATA["Đà Nẵng"].districts[district].zoom);
    } else {
      setMapTarget(LOCATION_DATA["Đà Nẵng"].center);
      setMapZoom(LOCATION_DATA["Đà Nẵng"].zoom);
    }
  };

  const handleWardChange = (e) => {
      const ward = e.target.value;
      setSelectedWard(ward);
      setSelectedAssetId(null);
      if (ward !== 'Tất cả') setMapZoom(15);
  };

  const handleItemClick = (asset) => {
    setMapTarget([asset.lat, asset.lng]); 
    setMapZoom(18); 
    setSelectedAssetId(asset.id); 
  };

  const uniqueCategories = ['Tất cả', 'Cống thoát nước', 'Đèn đường', 'Camera AI', 'Cây xanh đô thị', 'Trạm biến áp', 'Trạm xe buýt', 'Trụ cứu hỏa', 'Thùng rác công cộng', 'Trường học', 'Y tế'];
  
  const filteredAssets = assets.filter(a => {
    return selectedWard === 'Tất cả' || (a.address && a.address.includes(selectedWard));
  });

  return (
    <div className="dashboard-layout">
      
      {/* ================= KHỐI BẢN ĐỒ ================= */}
      <div className="map-panel">
        <div className="top-header">
          <button onClick={() => setShowListView(!showListView)} className="btn btn-toggle-list">
            {showListView ? 'Mở rộng Bản đồ' : '📋 Hiện danh sách'}
          </button>

          {isManager && (
            <div style={{ display: 'flex', gap: '10px', marginLeft: '10px' }}>
              <button onClick={toggleAI} style={{ padding: '6px 12px', backgroundColor: isAIEnabled ? '#673ab7' : '#9e9e9e', color: 'white', border: 'none', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold' }}>
                {isAIEnabled ? '🤖 AI Đang Bật' : '🤖 AI Tắt'}
              </button>
              <button onClick={loadPendingIncidents} className="btn btn-pending">🔔 Duyệt</button>
              <button onClick={() => setShowUserManagement(true)} style={{ padding: '6px 12px', backgroundColor: '#0288d1', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                👥 Nhân sự
              </button>
            </div>
          )}
          
          <div style={{ textAlign: 'right', marginLeft: '15px' }}>
            <div style={{ fontWeight: 'bold', color: '#2c3e50' }}>{username}</div>
            <div style={{ fontSize: '11px', color: isManager ? '#d32f2f' : '#1976d2', textTransform: 'uppercase' }}>
              {isManager ? '🛡️ Quản lý' : '👤 Người dân'}
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-logout" style={{ marginLeft: '10px' }}>Đăng xuất</button>
        </div>

        {!showListView && (
          <div className="filter-panel-floating">
            <h4 style={{ margin: '0 0 8px 0' }}>Lọc nhanh</h4>
            <select value={selectedLayer} onChange={(e) => setSelectedLayer(e.target.value)} className="form-select">
              {uniqueCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="form-select">
              <option value="Tất cả">Tất cả trạng thái</option>
              <option value="active">🟢 Đang hoạt động</option>
              <option value="broken">🔴 Đang hỏng</option>
              <option value="maintenance">🟡 Đang bảo trì</option>
            </select>
          </div>
        )}

        <MapContainer center={[16.0748, 108.1497]} zoom={14} style={{ height: '100%', width: '100%' }} onClick={() => setSelectedAssetId(null)}>
          <MapController targetPos={mapTarget} zoomLevel={mapZoom} />
          <ZoomTracker onZoomChange={setCurrentZoomLevel} />
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          
          {filteredAssets.map((asset) => (
            <Marker 
              key={asset.id} 
              position={[asset.lat, asset.lng]} 
              icon={getCustomIcon(asset.category_name, asset.status, selectedAssetId === asset.id, currentZoomLevel)}
            >
              <Popup>
                <div style={{ textAlign: 'center', minWidth: '160px' }}>
                  <h4 style={{ margin: '0 0 5px 0', color: '#1a73e8' }}>{asset.name}</h4>
                  <p style={{ fontSize: '12px', margin: '2px' }}><b>Loại:</b> {asset.category_name}</p>
                  
                  {isManager ? (
                    <select value={asset.status} onChange={(e) => handleDirectStatusChange(asset.id, e.target.value)} className="form-select" style={{ marginTop: '10px' }}>
                      <option value="active">🟢 Đang hoạt động</option>
                      <option value="broken">🔴 Đang hỏng</option>
                      <option value="maintenance">🟡 Đang bảo trì</option>
                    </select>
                  ) : (
                    <p style={{ fontSize: '12px', margin: '2px' }}>Trạng thái: <b>{asset.status === 'active' ? 'Hoạt động' : asset.status === 'broken' ? 'Đang hỏng' : 'Bảo trì'}</b></p>
                  )}
                  
                  {!isManager && (
                    <button onClick={() => setReportingAsset(asset)} className="btn btn-user" style={{ marginTop: '10px', width: '100%' }}>📸 Báo cáo hỏng hóc</button>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* ================= KHỐI SIDEBAR DANH SÁCH ================= */}
      {showListView && (
        <div className="sidebar-panel">
          <div className="sidebar-header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ margin: 0, color: '#333' }}>📋 Hạ tầng Đà Nẵng</h3>
              <button onClick={() => setShowListView(false)} style={{ background: '#f5f5f5', border: 'none', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', fontWeight: 'bold' }}>✖</button>
            </div>
            
            <label style={{fontSize: '12px', fontWeight: 'bold'}}>Phân loại & Trạng thái</label>
            <div style={{ display: 'flex', gap: '8px' }}>
                <select value={selectedLayer} onChange={(e) => setSelectedLayer(e.target.value)} className="form-select">
                    {uniqueCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="form-select">
                    <option value="Tất cả">Trạng thái</option>
                    <option value="active">🟢 Hoạt động</option>
                    <option value="broken">🔴 Hỏng</option>
                    <option value="maintenance">🟡 Bảo trì</option>
                </select>
            </div>

            <label style={{fontSize: '12px', fontWeight: 'bold'}}>Địa giới hành chính</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select value={selectedDistrict} onChange={handleDistrictChange} className="form-select">
                <option value="Tất cả">Quận/Huyện</option>
                {Object.keys(LOCATION_DATA["Đà Nẵng"].districts).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={selectedWard} onChange={handleWardChange} className="form-select" disabled={selectedDistrict === 'Tất cả'}>
                <option value="Tất cả">Xã/Phường</option>
                {selectedDistrict !== 'Tất cả' && LOCATION_DATA["Đà Nẵng"].districts[selectedDistrict].wards.map(w => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
          </div>

          <div className="asset-list-container">
            <p style={{ fontSize: '13px', color: '#666', marginTop: 0 }}>Hiển thị {filteredAssets.length} kết quả</p>
            {filteredAssets.map(asset => (
              <div 
                key={asset.id} 
                className="asset-list-item" 
                onClick={() => handleItemClick(asset)}
                style={{
                   backgroundColor: selectedAssetId === asset.id ? '#e3f2fd' : '#fff',
                   borderColor: selectedAssetId === asset.id ? '#2196f3' : '#e0e0e0'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <h4 style={{ margin: '0 0 5px 0', color: '#1976d2', fontSize: '15px' }}>{asset.name}</h4>
                  <span style={{ fontSize: '12px' }}>{asset.status === 'active' ? '🟢' : asset.status === 'broken' ? '🔴' : '🟡'}</span>
                </div>
                <p style={{ margin: '0', fontSize: '12px', color: '#555' }}>Loại: <b>{asset.category_name}</b></p>
                <p style={{ margin: '3px 0 0 0', fontSize: '11px', color: '#888' }}>📍 {asset.address}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {reportingAsset && <ReportModal asset={reportingAsset} username={username} onClose={() => setReportingAsset(null)} onSuccess={() => { setReportingAsset(null); loadAssets(); }} />}
      {showPending && <PendingModal incidents={pendingIncidents} onClose={() => setShowPending(false)} onApprove={handleApproveIncident} />}
      {showUserManagement && <UserManagementModal onClose={() => setShowUserManagement(false)} />}
    
  </div>
  );
}

export default App;