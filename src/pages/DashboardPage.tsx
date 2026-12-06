import WelcomeBanner from '../components/dashboard/WelcomeBanner';
import QuickActions from '../components/dashboard/QuickActions';
import KpiCards from '../components/dashboard/KpiCards';
import AttendanceCard from '../components/dashboard/AttendanceCard';
import EnrollmentCard from '../components/dashboard/EnrollmentCard';
import RevenueCard from '../components/dashboard/RevenueCard';
import ActivityStream from '../components/dashboard/ActivityStream';
import CircularsCard from '../components/dashboard/CircularsCard';
import AdmissionsTable from '../components/dashboard/AdmissionsTable';

// The Principal's main dashboard (converted from the Stitch "Main Desktop Dashboard").
export default function DashboardPage() {
  return (
    <>
      <WelcomeBanner />
      <QuickActions />
      <KpiCards />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg pb-space-xl">
        <AttendanceCard />
        <EnrollmentCard />
        <RevenueCard />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg pb-space-xl">
        <ActivityStream />
        <CircularsCard />
      </div>
      <AdmissionsTable />
    </>
  );
}
