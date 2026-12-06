import type {
  ActivityItem,
  AdmissionRow,
  AttendanceView,
  Circular,
  EnrollmentMonth,
  Gateway,
} from '../types/dashboard';

// ALL NUMBERS AND NAMES IN THIS FILE ARE SAMPLE DATA.
// In Phase 3 and later we replace them with real data from the Supabase database.

export const kpis = {
  enrolled: { total: '1,250', change: '+48 this term', capacity: '88.2% (1,250 / 1,420)', capacityPct: 88.2 },
  faculty: { total: '85', ratio: 'Ratio 15:1', onDuty: '82 On Duty Today', leave: '3 Approved Leave' },
  attendance: { rate: '94.5%', change: '▲ +1.2%', present: '1,181 Present', absent: '42 Absent', leave: '27 Leave' },
  fees: {
    monthLabel: 'November Fee Recovery',
    collected: '₨ 1.85M',
    received: '82% Recv',
    outstanding: '₨ 4,06,000',
    growth: '+6.4% yoy',
  },
};

export const termLabel = 'Term 2 Active';

export const attendanceViews: Record<'students' | 'staff', AttendanceView> = {
  students: {
    total: '1,250 Total Tracked',
    present: { label: 'Present: 1,181', pct: 94.5 },
    absent: { label: 'Absent: 42', pct: 3.4 },
    leave: { label: 'Leave: 27', pct: 2.1 },
    sections: [
      { name: 'Junior & Primary (Playgroup to Gr. 5)', pct: 96.2 },
      { name: 'Middle Section (Grades 6–8)', pct: 94.8 },
      { name: 'Matric & Cambridge O-Levels', pct: 92.5 },
    ],
    smsNote: 'SMS automated to 42 absent parents at 08:30 AM',
  },
  staff: {
    total: '85 Total Tracked',
    present: { label: 'Present: 82', pct: 96.5 },
    absent: { label: 'Absent: 0', pct: 0 },
    leave: { label: 'Leave: 3', pct: 3.5 },
    sections: [
      { name: 'Teaching Faculty', pct: 97.1 },
      { name: 'Administration', pct: 95.0 },
      { name: 'Support Staff', pct: 94.0 },
    ],
    smsNote: 'Late arrivals logged for 2 staff members',
  },
};

export const enrollmentMonths: EnrollmentMonth[] = [
  { label: 'Jun', value: '1.12k', heightPct: 65 },
  { label: 'Jul', value: '1.14k', heightPct: 70 },
  { label: 'Aug', value: '1.16k', heightPct: 74 },
  { label: 'Sep', value: '1.18k', heightPct: 78 },
  { label: 'Oct', value: '1.21k', heightPct: 85 },
  { label: 'Nov', value: '1.25k', heightPct: 96, active: true },
];

export const enrollmentWings = [
  { label: 'Early Years (Pre-KG)', count: '310 Students' },
  { label: 'Primary (1–5)', count: '460 Students' },
  { label: 'Middle (6–8)', count: '280 Students' },
  { label: 'Matric & O-Level', count: '200 Students' },
];

export const retentionRate = '97.8%';

export const revenue = {
  cycle: 'Cycle 26-11',
  target: 'Target: PKR 2.25M',
  collected: 'Collected: PKR 1.85M',
  collectedPct: 82,
  outstandingPct: 18,
  reminderLabel: 'Trigger WhatsApp Reminders (18 Defaulters)',
};

export const gateways: Gateway[] = [
  {
    icon: 'account_balance',
    iconClass: 'text-primary',
    name: '1Link / Kuickpay (API)',
    note: 'Digital Real-Time',
    amount: '₨ 10,73,000',
    share: '58% Share',
    shareClass: 'text-secondary',
  },
  {
    icon: 'store',
    iconClass: 'text-tertiary',
    name: 'Meezan / HBL Branches',
    note: 'Over the counter vouchers',
    amount: '₨ 5,92,000',
    share: '32% Share',
    shareClass: 'text-outline',
  },
  {
    icon: 'point_of_sale',
    iconClass: 'text-secondary',
    name: 'School Accounts Desk',
    note: 'Cash & Card POS',
    amount: '₨ 1,85,000',
    share: '10% Share',
    shareClass: 'text-outline',
  },
];

export const activities: ActivityItem[] = [
  {
    icon: 'how_to_reg',
    iconWrapClass: 'bg-primary-fixed text-primary',
    title: 'Student Admission Finalized',
    time: '12m ago',
    body: [{ strong: 'Muhammad Rayyan' }, ' (Roll: GR-9044) assigned to Grade 6-B by Registrar Office. Form-B verified.'],
  },
  {
    icon: 'receipt_long',
    iconWrapClass: 'bg-secondary-container text-secondary',
    title: 'Digital Fee Voucher Settled',
    time: '28m ago',
    body: [
      'Challan ',
      { strong: '#V-8942' },
      ' (',
      { mono: 'PKR 14,500' },
      ') settled via 1Link Bill-Pay for student ',
      { strong: 'Ayesha Fatima' },
      ' (Grade 8-Girls).',
    ],
  },
  {
    icon: 'qr_code_scanner',
    iconWrapClass: 'bg-surface-container-high text-tertiary',
    title: 'Staff QR Check-In Closed',
    time: '08:05 AM',
    body: ['82 of 85 academic faculty checked in via the Gate-1 QR scanner. Late arrival logged for 2 staff members.'],
  },
  {
    icon: 'calendar_month',
    iconWrapClass: 'bg-error-container text-error',
    title: 'Examination Schedule Dispatched',
    time: 'Yesterday',
    body: ['Class 10 Matric & O-Level Mock Examinations date-sheet published to Student Portal. Theory tests commence Monday, 9 Nov.'],
  },
];

export const circulars: Circular[] = [
  {
    title: 'Directorate Inspection',
    tag: 'Urgent',
    tagClass: 'bg-error-container text-on-error-container font-bold',
    text: 'Education Department inspection team visiting the Main Campus on Friday 13 November. Teacher lesson plans must be countersigned.',
  },
  {
    title: 'Winter Timings Schedule',
    tag: 'Active',
    tagClass: 'bg-secondary-container text-on-secondary-container',
    text: 'Revised operational hours effective from next week: 08:30 AM to 02:00 PM for all Senior and Primary branches.',
  },
];

export const admissions: AdmissionRow[] = [
  {
    initials: 'DK',
    avatarClass: 'bg-primary-fixed text-primary',
    name: 'Muhammad Daniyal Khan',
    parent: 'Father: Tariq Khan',
    admissionId: 'ADM-2026-0421',
    className: 'Grade 9-A',
    classNote: 'Science Group',
    group: 'senior',
    campus: 'Main Campus',
    enrolledOn: '04 Nov 2026',
    feeState: 'paid',
    feeLabel: 'Paid (V-1029)',
    state: 'approved',
    stateLabel: 'Approved',
  },
  {
    initials: 'FZ',
    avatarClass: 'bg-secondary-container text-secondary',
    name: 'Fatima Zahra',
    parent: 'Father: Imran Ahmed',
    admissionId: 'ADM-2026-0422',
    className: 'Grade 7-B',
    classNote: 'Middle Wing',
    group: 'middle',
    campus: 'Main Campus',
    enrolledOn: '03 Nov 2026',
    feeState: 'paid',
    feeLabel: 'Paid (V-1030)',
    state: 'approved',
    stateLabel: 'Approved',
  },
  {
    initials: 'SH',
    avatarClass: 'bg-surface-container-high text-tertiary',
    name: 'Syed Hamza Ali',
    parent: 'Father: S. Waqar Ali',
    admissionId: 'ADM-2026-0423',
    className: 'Grade 1-Green',
    classNote: 'Junior Wing',
    group: 'primary',
    campus: 'Primary Wing Campus',
    enrolledOn: '02 Nov 2026',
    feeState: 'pending',
    feeLabel: 'Pending Verification',
    state: 'review',
    stateLabel: 'Under Review',
  },
  {
    initials: 'ZF',
    avatarClass: 'bg-primary-fixed text-primary',
    name: 'Zoya Farooq',
    parent: 'Father: Farooq Siddiqui',
    admissionId: 'ADM-2026-0424',
    className: 'Grade 10-C',
    classNote: 'Computer Science',
    group: 'senior',
    campus: 'Main Campus',
    enrolledOn: '01 Nov 2026',
    feeState: 'paid',
    feeLabel: 'Paid (V-1018)',
    state: 'approved',
    stateLabel: 'Approved',
  },
  {
    initials: 'AR',
    avatarClass: 'bg-error-container text-error',
    name: 'Abdul Rehman',
    parent: 'Father: Bilal Sheikh',
    admissionId: 'ADM-2026-0425',
    className: 'Grade 4-Blue',
    classNote: 'Primary Wing',
    group: 'primary',
    campus: 'Primary Wing Campus',
    enrolledOn: '31 Oct 2026',
    feeState: 'awaited',
    feeLabel: 'Doc Awaited',
    state: 'incomplete',
    stateLabel: 'Incomplete',
  },
  {
    initials: 'MK',
    avatarClass: 'bg-primary-fixed text-primary',
    name: 'Mahnoor Kashif',
    parent: 'Father: Kashif Raza',
    admissionId: 'ADM-2026-0426',
    className: 'O-Levels Year 1',
    classNote: 'Cambridge Curriculum',
    group: 'olevel',
    campus: 'Senior Cambridge Wing',
    enrolledOn: '30 Oct 2026',
    feeState: 'paid',
    feeLabel: 'Paid (V-1012)',
    state: 'approved',
    stateLabel: 'Approved',
  },
];

export const admissionsTotal = 48;
