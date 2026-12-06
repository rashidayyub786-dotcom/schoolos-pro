export interface NavItem {
  label: string;
  path: string;
  icon: string;
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', path: '/', icon: 'dashboard' }],
  },
  {
    title: 'People Management',
    items: [
      { label: 'Students', path: '/students', icon: 'school' },
      { label: 'Parents', path: '/parents', icon: 'family_restroom' },
      { label: 'Teachers & Staff', path: '/teachers-and-staff', icon: 'badge' },
      { label: 'Admissions', path: '/admissions', icon: 'person_add', badge: '12 New' },
    ],
  },
  {
    title: 'Academics',
    items: [
      { label: 'Classes & Sections', path: '/classes-and-sections', icon: 'meeting_room' },
      { label: 'Subjects', path: '/subjects', icon: 'menu_book' },
      { label: 'Syllabus & SLOs', path: '/syllabus-and-slos', icon: 'fact_check' },
      { label: 'Timetable', path: '/timetable', icon: 'calendar_month' },
      { label: 'Attendance', path: '/attendance', icon: 'fingerprint' },
      { label: 'Homework', path: '/homework', icon: 'assignment' },
    ],
  },
  {
    title: 'Examination',
    items: [
      { label: 'Examinations', path: '/examinations', icon: 'quiz' },
      { label: 'Question Bank', path: '/question-bank', icon: 'folder_special' },
      { label: 'Paper Composer', path: '/paper-composer', icon: 'edit_document' },
      { label: 'Results & Report Cards', path: '/results-and-report-cards', icon: 'grade' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Fees & Finance', path: '/fees-and-finance', icon: 'payments' },
      { label: 'Payroll', path: '/payroll', icon: 'account_balance_wallet' },
      { label: 'HR Management', path: '/hr-management', icon: 'groups' },
      { label: 'Library', path: '/library', icon: 'local_library' },
      { label: 'School Store', path: '/school-store', icon: 'storefront' },
      { label: 'Visitors', path: '/visitors', icon: 'sensor_occupied' },
      { label: 'Transport', path: '/transport', icon: 'directions_bus' },
    ],
  },
  {
    title: 'Management',
    items: [
      { label: 'Communication', path: '/communication', icon: 'chat' },
      { label: 'Reports & Analytics', path: '/reports-and-analytics', icon: 'analytics' },
      { label: 'Settings', path: '/settings', icon: 'settings' },
    ],
  },
];
