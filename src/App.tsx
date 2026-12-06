import { Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import DashboardPage from './pages/DashboardPage';
import ComingSoonPage from './pages/ComingSoonPage';
import StudentsPage from './pages/StudentsPage';
import AttendancePage from './pages/AttendancePage';
import LoginPage from './pages/LoginPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { navGroups } from './config/navigation';

// Every menu item except the Dashboard gets a placeholder page for now.
// We replace these one by one as we build each module.
const otherPages = navGroups.flatMap((group) => group.items).filter((item) => item.path !== '/' && item.path !== '/students' && item.path !== '/attendance');

function Gate() {
  const { user, mustChangePin } = useAuth();
  if (!user || mustChangePin) return <LoginPage />;
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        {otherPages.map((item) => (
          <Route key={item.path} path={item.path} element={<ComingSoonPage />} />
        ))}
        <Route path="*" element={<ComingSoonPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
