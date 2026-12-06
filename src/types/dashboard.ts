export type Segment = string | { strong: string } | { mono: string };

export type StudentGroup = 'primary' | 'middle' | 'senior' | 'olevel';

export type FeeState = 'paid' | 'pending' | 'awaited';
export type AdmissionState = 'approved' | 'review' | 'incomplete';

export interface AdmissionRow {
  initials: string;
  avatarClass: string;
  name: string;
  parent: string;
  admissionId: string;
  className: string;
  classNote: string;
  group: StudentGroup;
  campus: string;
  enrolledOn: string;
  feeState: FeeState;
  feeLabel: string;
  state: AdmissionState;
  stateLabel: string;
}

export interface ActivityItem {
  icon: string;
  iconWrapClass: string;
  title: string;
  time: string;
  body: Segment[];
}

export interface Circular {
  title: string;
  tag: string;
  tagClass: string;
  text: string;
}

export interface Gateway {
  icon: string;
  iconClass: string;
  name: string;
  note: string;
  amount: string;
  share: string;
  shareClass: string;
}

export interface AttendanceView {
  total: string;
  present: { label: string; pct: number };
  absent: { label: string; pct: number };
  leave: { label: string; pct: number };
  sections: { name: string; pct: number }[];
  smsNote: string;
}

export interface EnrollmentMonth {
  label: string;
  value: string;
  heightPct: number;
  active?: boolean;
}
