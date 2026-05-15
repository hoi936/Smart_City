import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
// Import Nút Google Login
import { GoogleLogin } from '@react-oauth/google';

const Login = () => {
  const [view, setView] = useState('login'); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('user');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const navigate = useNavigate();

  // 1. ĐĂNG NHẬP THƯỜNG
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userRole', res.data.user.role);
      localStorage.setItem('username', res.data.user.username);
      navigate('/map'); 
    } catch (err) {
      alert(err.response?.data?.message || "Đăng nhập thất bại");
    }
  };

  // 1.5. ĐĂNG NHẬP GOOGLE
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/google', { 
        token: credentialResponse.credential 
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userRole', res.data.user.role);
      localStorage.setItem('username', res.data.user.username);
      navigate('/map'); 
    } catch (err) {
      alert(err.response?.data?.message || "Đăng nhập Google thất bại");
    }
  };

  // 2. ĐĂNG KÝ
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', { username, email, password, role });
      alert(res.data.message);
      if (res.data.requireOTP) {
        setView('verify-register-otp'); 
      } else {
        setView('login'); 
      }
    } catch (err) {
      alert(err.response?.data?.message || "Đăng ký thất bại");
    }
  };

  // 3. XÁC NHẬN OTP ĐĂNG KÝ
  const handleVerifyRegisterOTP = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/verify-otp', { email, otp });
      alert(res.data.message);
      setView('login'); 
      setOtp('');
      setPassword('');
    } catch (err) {
      alert(err.response?.data?.message || "Xác thực thất bại");
    }
  };

  // 4. QUÊN MẬT KHẨU
  const handleForgot = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/forgot-password', { email });
      alert(res.data.message);
      setView('reset-password'); 
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi gửi email");
    }
  };

  // 5. ĐẶT LẠI MẬT KHẨU
  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/reset-password', { email, otp, newPassword });
      alert(res.data.message);
      setView('login');
      setOtp('');
      setNewPassword('');
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi đặt lại mật khẩu");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        
        {view === 'login' && (
          <form onSubmit={handleLogin}>
            <h2>ĐĂNG NHẬP</h2>
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={styles.input} required />
            <input type="password" placeholder="Mật khẩu" value={password} onChange={(e) => setPassword(e.target.value)} style={styles.input} required />
            <button type="submit" style={styles.button}>Đăng nhập</button>
            
            {/* --- NÚT ĐĂNG NHẬP GOOGLE NẰM Ở ĐÂY --- */}
            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center' }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => alert("Lỗi kết nối tới Google")}
                text="signin_with"
                shape="rectangular"
              />
            </div>

            <div style={styles.linkGroup}>
              <span onClick={() => setView('forgot')} style={styles.link}>Quên mật khẩu?</span>
              <span onClick={() => setView('register')} style={styles.link}>Tạo tài khoản mới</span>
            </div>
          </form>
        )}

        {view === 'register' && (
          <form onSubmit={handleRegister}>
            <h2>ĐĂNG KÝ TÀI KHOẢN</h2>
            <input type="text" placeholder="Tên hiển thị" value={username} onChange={(e) => setUsername(e.target.value)} style={styles.input} required />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={styles.input} required />
            <input type="password" placeholder="Mật khẩu" value={password} onChange={(e) => setPassword(e.target.value)} style={styles.input} required />
            <select value={role} onChange={(e) => setRole(e.target.value)} style={styles.input}>
              <option value="user">Người dân (User)</option>
              <option value="manager">Quản lý (Manager)</option>
            </select>
            <button type="submit" style={{...styles.button, backgroundColor: '#28a745'}}>Đăng ký ngay</button>
            <div style={{ marginTop: '15px', fontSize: '14px' }}>
              Đã có tài khoản? <span onClick={() => setView('login')} style={styles.link}>Đăng nhập</span>
            </div>
          </form>
        )}

        {view === 'verify-register-otp' && (
          <form onSubmit={handleVerifyRegisterOTP}>
            <h2>XÁC THỰC EMAIL</h2>
            <p style={{ fontSize: '13px', color: '#666' }}>Vui lòng nhập mã OTP 6 số vừa được gửi tới <b>{email}</b></p>
            <input type="text" placeholder="Nhập mã OTP" value={otp} onChange={(e) => setOtp(e.target.value)} style={{...styles.input, textAlign: 'center', fontSize: '20px', letterSpacing: '5px'}} maxLength="6" required />
            <button type="submit" style={{...styles.button, backgroundColor: '#17a2b8'}}>Xác thực & Hoàn tất</button>
          </form>
        )}

        {view === 'forgot' && (
          <form onSubmit={handleForgot}>
            <h2>KHÔI PHỤC MẬT KHẨU</h2>
            <p style={{ fontSize: '13px', color: '#666' }}>Hệ thống sẽ gửi mã xác thực OTP về hòm thư của bạn.</p>
            <input type="email" placeholder="Nhập Email đã đăng ký" value={email} onChange={(e) => setEmail(e.target.value)} style={styles.input} required />
            <button type="submit" style={{...styles.button, backgroundColor: '#ffc107', color: '#000'}}>Gửi mã OTP</button>
            <div style={{ marginTop: '15px', fontSize: '14px' }}>
              <span onClick={() => setView('login')} style={styles.link}>Quay lại Đăng nhập</span>
            </div>
          </form>
        )}

        {view === 'reset-password' && (
          <form onSubmit={handleResetPassword}>
            <h2>TẠO MẬT KHẨU MỚI</h2>
            <p style={{ fontSize: '13px', color: '#666' }}>Nhập mã OTP đã nhận và mật khẩu mới.</p>
            <input type="text" placeholder="Nhập mã OTP (6 số)" value={otp} onChange={(e) => setOtp(e.target.value)} style={{...styles.input, textAlign: 'center', letterSpacing: '5px'}} maxLength="6" required />
            <input type="password" placeholder="Nhập mật khẩu mới" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={styles.input} required />
            <button type="submit" style={{...styles.button, backgroundColor: '#e83e8c'}}>Đổi mật khẩu</button>
          </form>
        )}

      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5', fontFamily: 'Arial, sans-serif' },
  card: { padding: '40px', backgroundColor: '#fff', borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', textAlign: 'center', width: '350px', transition: 'all 0.3s ease' },
  input: { width: '100%', padding: '12px', margin: '10px 0', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box', outline: 'none' },
  button: { width: '100%', padding: '12px', backgroundColor: '#007bff', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', marginTop: '10px' },
  linkGroup: { display: 'flex', justifyContent: 'space-between', marginTop: '15px', fontSize: '14px' },
  link: { color: '#007bff', cursor: 'pointer', textDecoration: 'underline' }
};

export default Login;