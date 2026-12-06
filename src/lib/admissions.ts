import type { AdmissionRow, AdmissionState, FeeState, StudentGroup } from '../types/dashboard';

// What one admission looks like in the Google Sheet (and in the form).
export interface AdmissionRecord {
  admissionId: string;
  name: string;
  parent: string;
  className: string;
  classNote: string;
  group: StudentGroup;
  campus: string;
  enrolledOn: string;
  feeState: FeeState;
  state: AdmissionState;
}

export type AdmissionInput = Pick<AdmissionRecord, 'name' | 'parent' | 'className' | 'classNote' | 'group' | 'campus' | 'feeState'>;

export const campuses = ['Girls Campus', 'Boys Campus', 'Montessori Campus'];

export const groupOptions: { value: StudentGroup; label: string }[] = [
  { value: 'primary', label: 'Playgroup – Grade 5' },
  { value: 'middle', label: 'Grade 6 – 8' },
  { value: 'senior', label: 'Grade 9 – 10' },
  { value: 'olevel', label: 'Cambridge O-Level' },
];

export const feeOptions: { value: FeeState; label: string }[] = [
  { value: 'pending', label: 'Pending Verification' },
  { value: 'paid', label: 'Paid' },
  { value: 'awaited', label: 'Documents Awaited' },
];

const feeLabels: Record<FeeState, string> = { paid: 'Paid', pending: 'Pending Verification', awaited: 'Doc Awaited' };
const stateLabels: Record<AdmissionState, string> = { approved: 'Approved', review: 'Under Review', incomplete: 'Incomplete' };
const avatarClasses = [
  'bg-primary-fixed text-primary',
  'bg-secondary-container text-secondary',
  'bg-surface-container-high text-tertiary',
];

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? '?').slice(0, 2);
  return letters.toUpperCase();
}

// Turns a sheet record into the row the dashboard table shows.
export function toRow(record: AdmissionRecord): AdmissionRow {
  const seed = record.admissionId.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return {
    initials: initialsOf(record.name),
    avatarClass: record.state === 'incomplete' ? 'bg-error-container text-error' : avatarClasses[seed % avatarClasses.length],
    name: record.name,
    parent: `Father: ${record.parent}`,
    admissionId: record.admissionId,
    className: record.className,
    classNote: record.classNote,
    group: record.group,
    campus: record.campus,
    enrolledOn: record.enrolledOn,
    feeState: record.feeState,
    feeLabel: feeLabels[record.feeState],
    state: record.state,
    stateLabel: stateLabels[record.state],
  };
}
