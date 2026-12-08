import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';

// Login and Register are public. Every other page is inside ProtectedRoute,
// so it cannot be opened without logging in (proposal 3.1).
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="activities" element={<ComingSoonPage title="Activities" step={4} />} />
        <Route path="routines" element={<ComingSoonPage title="Routines" step={5} />} />
        <Route path="focus" element={<ComingSoonPage title="Focus Mode" step={7} />} />
        <Route path="overview" element={<ComingSoonPage title="Weekly Overview" step={8} />} />
        <Route path="settings" element={<ComingSoonPage title="Settings" step={9} />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
