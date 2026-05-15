import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import App from './App.jsx';
import Login from './Login.jsx';
// Import thư viện Provider
import { GoogleOAuthProvider } from '@react-oauth/google';

// Thay Client ID của bạn vào đây
const GOOGLE_CLIENT_ID = "969082982386-62s95rmjq5mv081j97cgs77cp16ui9p7.apps.googleusercontent.com";

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/map" element={<App />} />
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </GoogleOAuthProvider>
  </React.StrictMode>
);