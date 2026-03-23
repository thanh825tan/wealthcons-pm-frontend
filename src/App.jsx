import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ShopdrawingsPage from './pages/ShopdrawingsPage';
import RFIPage from './pages/RFIPage';
import RFIDetailPage from './pages/RFIDetailPage';

dayjs.locale('vi');

const theme = {
  token: {
    colorPrimary: '#0d1b2a',
    colorError: '#c0392b',
    borderRadius: 8,
    fontFamily: "'Segoe UI', -apple-system, sans-serif",
  },
  components: {
    Button: { colorPrimary: '#0d1b2a' },
    Menu: { darkItemBg: '#0d1b2a', darkItemSelectedBg: '#c0392b' },
  }
};

export default function App() {
  return (
    <ConfigProvider locale={viVN} theme={theme}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/projects" replace />} />
              <Route path="projects" element={<ProjectsPage />} />
              <Route path="projects/:id" element={<ProjectDetailPage />} />
              <Route path="shopdrawings" element={<ShopdrawingsPage />} />
              <Route path="rfi" element={<RFIPage />} />
              <Route path="rfi/:id" element={<RFIDetailPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ConfigProvider>
  );
}
