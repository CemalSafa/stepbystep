import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import ActivitiesPage from './pages/ActivitiesPage.jsx';
import ActivityEditorPage from './pages/ActivityEditorPage.jsx';
import RoutinesPage from './pages/RoutinesPage.jsx';
import RoutineEditorPage from './pages/RoutineEditorPage.jsx';
import FocusPage from './pages/FocusPage.jsx';
import { ProfilesProvider } from './profiles/ProfilesProvider.jsx';

// Login and Register are public. Every other page is inside ProtectedRoute,
// so it cannot be opened without logging in (proposal 3.1). ProfilesProvider sits
// inside it: profiles are loaded only for a logged-in caregiver.
// The caregiver pages share Layout (the menu); Focus Mode is outside it, because
// the person using it should see no menu (proposal, Figure 2).
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute><ProfilesProvider><Outlet /></ProfilesProvider></ProtectedRoute>}>
        <Route path="focus" element={<FocusPage />} />

        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="activities" element={<ActivitiesPage />} />
          <Route path="activities/new" element={<ActivityEditorPage />} />
          <Route path="activities/:id" element={<ActivityEditorPage />} />
          <Route path="routines" element={<RoutinesPage />} />
          <Route path="routines/new" element={<RoutineEditorPage />} />
          <Route path="routines/:id" element={<RoutineEditorPage />} />
          <Route path="overview" element={<ComingSoonPage title="Weekly Overview" step={8} />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
