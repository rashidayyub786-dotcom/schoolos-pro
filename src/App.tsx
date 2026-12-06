import { Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import DashboardPage from './pages/DashboardPage';
import ComingSoonPage from './pages/ComingSoonPage';
import StudentsPage from './pages/StudentsPage';
import AttendancePage from './pages/AttendancePage';
import * as M from './pages/modules/simple';
import FeesPage from './pages/FeesPage';
import { ExamsPage, ResultsPage } from './pages/ExamsPage';
import { TeachersPage, ParentsPage, AdmissionsPage } from './pages/modules/people';
import { TimetablePage, PayrollPage, LibraryPage, TransportPage, StorePage, PaperComposerPage } from './pages/modules/ops';
import { ReportsPage, SettingsPage } from './pages/modules/insight';
import LoginPage from './pages/LoginPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { navGroups } from './config/navigation';

// Every menu item except the Dashboard gets a placeholder page for now.
// We replace these one by one as we build each module.
const done = ['/reports-and-analytics', '/settings', '/teachers-and-staff', '/parents', '/admissions', '/timetable', '/payroll', '/library', '/transport', '/school-store', '/paper-composer', '/examinations', '/results-and-report-cards', '/fees-and-finance', '/classes-and-sections', '/subjects', '/syllabus-and-slos', '/homework', '/question-bank', '/hr-management', '/visitors', '/communication'];
const otherPages = navGroups.flatMap((group) => group.items).filter((item) => item.path !== '/' && item.path !== '/students' && item.path !== '/attendance' && !done.includes(item.path));

function Gate() {
  const { user, mustChangePin } = useAuth();
  if (!user || mustChangePin) return <LoginPage />;
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/fees-and-finance" element={<FeesPage />} />
        <Route path="/examinations" element={<ExamsPage />} />
        <Route path="/results-and-report-cards" element={<ResultsPage />} />
        <Route path="/teachers-and-staff" element={<TeachersPage />} />
        <Route path="/parents" element={<ParentsPage />} />
        <Route path="/admissions" element={<AdmissionsPage />} />
        <Route path="/timetable" element={<TimetablePage />} />
        <Route path="/payroll" element={<PayrollPage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/transport" element={<TransportPage />} />
        <Route path="/school-store" element={<StorePage />} />
        <Route path="/paper-composer" element={<PaperComposerPage />} />
        <Route path="/reports-and-analytics" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/classes-and-sections" element={<M.ClassesPage />} />
        <Route path="/subjects" element={<M.SubjectsPage />} />
        <Route path="/syllabus-and-slos" element={<M.SyllabusPage />} />
        <Route path="/homework" element={<M.HomeworkPage />} />
        <Route path="/question-bank" element={<M.QuestionBankPage />} />
        <Route path="/hr-management" element={<M.LeavesPage />} />
        <Route path="/visitors" element={<M.VisitorsPage />} />
        <Route path="/communication" element={<M.NoticesPage />} />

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
