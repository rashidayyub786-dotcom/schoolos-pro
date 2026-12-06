import { useMemo, useState } from 'react';
import Icon from '../ui/Icon';
import { useAdmissions } from '../../hooks/useAdmissions';
import AddAdmissionModal from './AddAdmissionModal';
import { isLive } from '../../lib/api';
import { school } from '../../data/school';
import type { AdmissionState, FeeState, StudentGroup } from '../../types/dashboard';

const feeBadge: Record<FeeState, string> = {
  paid: 'bg-secondary-container text-on-secondary-container',
  pending: 'bg-surface-container-highest text-tertiary',
  awaited: 'bg-error-container text-on-error-container',
};

const stateBadge: Record<AdmissionState, { wrap: string; dot: string }> = {
  approved: { wrap: 'bg-secondary-container text-on-secondary-container', dot: 'bg-secondary' },
  review: { wrap: 'bg-surface-container-high text-tertiary', dot: 'bg-tertiary' },
  incomplete: { wrap: 'bg-error-container text-on-error-container', dot: 'bg-error' },
};

const filters: { label: string; groups: StudentGroup[] | null }[] = [
  { label: 'All Classes', groups: null },
  { label: 'Grade 9 & 10 (Science)', groups: ['senior'] },
  { label: 'Cambridge O-Levels', groups: ['olevel'] },
  { label: 'Primary Grades', groups: ['primary'] },
];

const th = 'py-2.5 px-space-md font-semibold';

export default function AdmissionsTable() {
  const [query, setQuery] = useState('');
  const [filterIndex, setFilterIndex] = useState(0);
  const [adding, setAdding] = useState(false);
  const { rows: admissions, total: admissionsTotal, loading, error, add } = useAdmissions();

  const rows = useMemo(() => {
    const text = query.trim().toLowerCase();
    const groups = filters[filterIndex].groups;
    return admissions.filter((row) => {
      const matchesText = !text || row.name.toLowerCase().includes(text) || row.admissionId.toLowerCase().includes(text);
      const matchesGroup = !groups || groups.includes(row.group);
      return matchesText && matchesGroup;
    });
  }, [query, filterIndex, admissions]);

  return (
    <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
      {adding && <AddAdmissionModal onClose={() => setAdding(false)} onSave={add} />}
      {(loading || error || !isLive) && (
        <p className="px-space-lg pt-space-sm font-body-sm text-body-sm text-on-surface-variant">
          {error || (loading ? 'Loading from Google Sheet…' : 'Demo mode – sample data, not saved')}
        </p>
      )}
      <div className="p-space-lg flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">Recent Admissions & Registrations</h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            Academic Session {school.session} • Approved Student Enrolment Registry
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onClick={() => setAdding(true)} className="h-8 px-3 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-semibold">+ New Admission</button>
          <div className="relative">
            <Icon name="search" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-outline" />
            <input
              className="h-8 pl-8 pr-3 bg-surface rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary-container w-44"
              placeholder="Search student or GR..."
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <select
            className="h-8 px-2 bg-surface rounded-lg font-label-sm text-label-sm text-on-surface focus:outline-none"
            value={filterIndex}
            onChange={(event) => setFilterIndex(Number(event.target.value))}
          >
            {filters.map((filter, index) => (
              <option key={filter.label} value={index}>
                {filter.label}
              </option>
            ))}
          </select>
          <a
            className="h-8 px-3 bg-surface-container hover:bg-surface-container-high text-primary font-label-sm text-label-sm rounded-lg flex items-center gap-1 font-semibold transition-colors"
            href="#"
          >
            View All Admissions ({admissionsTotal})
          </a>
        </div>
      </div>

      <div className="overflow-x-auto w-full">
        <table className="w-full text-left font-body-md text-body-md border-collapse">
          <thead>
            <tr className="bg-surface-container-low font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
              <th className="py-2.5 px-space-lg font-semibold">Student Name & Parent</th>
              <th className={th}>GR / Admission ID</th>
              <th className={th}>Class / Section</th>
              <th className={th}>Assigned Campus</th>
              <th className={th}>Enrolled Date</th>
              <th className={th}>Voucher / Fee</th>
              <th className="py-2.5 px-space-lg font-semibold">Status</th>
              <th className="py-2.5 px-space-md text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container">
            {rows.map((row) => (
              <tr key={row.admissionId} className="hover:bg-surface-container-low/50 transition-colors">
                <td className="py-3 px-space-lg">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-full font-bold flex items-center justify-center text-xs shrink-0 ${row.avatarClass}`}
                    >
                      {row.initials}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label-md text-label-md font-semibold text-on-surface truncate">{row.name}</span>
                      <span className="font-body-sm text-body-sm text-outline truncate">{row.parent}</span>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-space-md font-mono font-medium text-xs text-on-surface">{row.admissionId}</td>
                <td className="py-3 px-space-md">
                  <span className="font-label-md text-label-md text-on-surface font-semibold">{row.className}</span>
                  <span className="block font-label-sm text-label-sm text-outline">{row.classNote}</span>
                </td>
                <td className="py-3 px-space-md font-body-sm text-body-sm text-on-surface">{row.campus}</td>
                <td className="py-3 px-space-md font-body-sm text-body-sm text-on-surface-variant font-mono">{row.enrolledOn}</td>
                <td className="py-3 px-space-md">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded font-label-sm text-label-sm font-semibold ${feeBadge[row.feeState]}`}
                  >
                    {row.feeLabel}
                  </span>
                </td>
                <td className="py-3 px-space-lg">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-label-sm text-label-sm font-semibold ${stateBadge[row.state].wrap}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${stateBadge[row.state].dot}`} />
                    {row.stateLabel}
                  </span>
                </td>
                <td className="py-3 px-space-md text-right">
                  <button className="p-1 rounded text-outline hover:text-on-surface hover:bg-surface-container transition-colors">
                    <Icon name="more_vert" className="text-[18px]" />
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center font-body-md text-body-md text-on-surface-variant">
                  No students match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="p-space-md px-space-lg bg-surface-container-low flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
        <span>
          Showing <strong>{rows.length === 0 ? 0 : `1 to ${rows.length}`}</strong> of {admissionsTotal} new admissions recorded this term
        </span>
        <div className="flex items-center gap-1">
          <button className="px-2.5 py-1 rounded bg-surface-container-lowest text-outline hover:text-on-surface font-medium disabled:opacity-50" disabled>
            Previous
          </button>
          <button className="px-2.5 py-1 rounded bg-primary-container text-on-primary font-bold">1</button>
          <button className="px-2.5 py-1 rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container font-medium">2</button>
          <button className="px-2.5 py-1 rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container font-medium">3</button>
          <button className="px-2.5 py-1 rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container font-medium">Next</button>
        </div>
      </div>
    </div>
  );
}
