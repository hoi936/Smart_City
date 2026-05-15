import L from 'leaflet';

// ĐƯA houseIcon RA NGOÀI (CẤP CAO NHẤT CỦA FILE)
export const houseIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/25/25694.png', 
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30]
});

// Thêm tham số currentZoom (mặc định là 14)
export const getCustomIcon = (categoryName, status, isSelected = false, currentZoom = 14) => {
  let iconUrl = 'https://img.icons8.com/color/96/marker--v1.png';
  
  const icons = {
    'Cống thoát nước': 'https://img.icons8.com/color/96/manhole.png',
    'Đèn đường': 'https://img.icons8.com/color/96/street-light.png',
    'Camera AI': 'https://img.icons8.com/color/96/cctv.png',
    'Cây xanh đô thị': 'https://img.icons8.com/color/96/tree.png',
    'Trạm biến áp': 'https://img.icons8.com/color/96/high-voltage.png',
    'Trạm xe buýt': 'https://img.icons8.com/color/96/bus.png',
    'Trụ cứu hỏa': 'https://img.icons8.com/color/96/fire-hydrant.png',
    'Thùng rác công cộng': 'https://img.icons8.com/color/96/trash--v1.png',
    'Trường học': 'https://img.icons8.com/color/96/school.png',
    'Y tế': 'https://img.icons8.com/color/96/hospital-3.png'
  };

  // 1. CHỈNH SIZE GỐC (Vừa phải hơn, chuẩn phân cấp)
  const categorySizes = {
    'Trường học': 32,           // To nhất
    'Y tế': 32,
    'Trạm xe buýt': 26,         
    'Cây xanh đô thị': 24,
    'Trạm biến áp': 24,         
    'Camera AI': 22,
    'Đèn đường': 20,
    'Trụ cứu hỏa': 20,
    'Cống thoát nước': 18,      // Nhỏ nhất
    'Thùng rác công cộng': 18
  };

  if (icons[categoryName]) iconUrl = icons[categoryName];
  const baseSize = categorySizes[categoryName] || 24;

  // 2. LOGIC TỰ ĐỘNG THU NHỎ/PHÓNG TO THEO TỶ LỆ BẢN ĐỒ
  let scale = 1;
  if (currentZoom <= 9) scale = 0.2;       // Zoom ra quốc gia/thế giới -> Thu nhỏ thành dấu chấm
  else if (currentZoom <= 12) scale = 0.5; // Zoom ra toàn thành phố -> Nhỏ vừa
  else if (currentZoom <= 14) scale = 0.8; // Zoom cấp Quận -> Hơi nhỏ
  else if (currentZoom >= 17) scale = 1.3; // Zoom sát đường (Cận cảnh) -> Phóng to rõ nét
  else scale = 1;                          // Zoom mặc định (15-16)

  // Điểm đang được CHỌN trên danh sách sẽ bự hơn các điểm khác 1.5 lần
  const finalSize = isSelected ? (baseSize * scale * 1.5) : (baseSize * scale);

  let customClass = '';
  if (status === 'broken') customClass += ' marker-broken ';
  if (isSelected) customClass += ' marker-selected ';

  return new L.Icon({
    iconUrl: iconUrl,
    iconSize: [finalSize, finalSize],
    iconAnchor: [finalSize / 2, finalSize], // Giữ tâm ở sát mặt đất
    popupAnchor: [0, -finalSize], 
    className: customClass.trim()
  });
};