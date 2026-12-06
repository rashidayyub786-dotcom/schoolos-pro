import { useState } from 'react';
import Icon from '../ui/Icon';
import { attendanceViews } from '../../data/mockDashboard';

type Tab = 'students' | 'staff';

const tabActive = 'bg-surface-container-lowest text-primary shadow-sm font-semibold';
const tabIdle = 'text-on-surface-variant hover:text-on-surface';

export default function AttendanceCard() {
  const [tab, setTab] = useState<Tab>('students');
  const view = attendanceViews[tab];

  return (
    <div className="lg:col-span-4 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <Icon name="event_available" className="text-[20px] text-primary" />
            <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">Attendance Matrix</h2>
          </div>
          <div className="flex items-center bg-surface-container p-0.5 rounded-lg text-xs font-medium">
            <button
              onClick={() => setTab('students')}
              className={`px-2 py-0.5 rounded-md font-label-sm text-label-sm ${tab === 'students' ? tabActive : tabIdle}`}
            >
              Students
            </button>
            <button
              onClick={() => setTab('staff')}
              className={`px-2 py-0.5 rounded-md font-label-sm text-label-sm ${tab === 'staff' ? tabActive : tabIdle}`}
            >
              Staff
            </button>
          </div>
        </div>

        <div className="pt-2">
          <div className="flex justify-between font-label-sm text-label-sm mb-1.5">
            <span className="text-on-surface-variant">Aggregate Daily Ratio</span>
            <span className="font-bold text-on-surface">{view.total}</span>
          </div>
          <div className="w-full h-3 rounded-full bg-surface-container flex overflow-hidden gap-0.5">
            <div className="bg-secondary h-full rounded-l-full" style={{ width: `${view.present.pct}%` }} />
            <div className="bg-error h-full" style={{ width: `${view.absent.pct}%` }} />
            <div className="bg-tertiary-fixed-dim h-full rounded-r-full" style={{ width: `${view.leave.pct}%` }} />
          </div>
          <div className="flex items-center justify-between mt-2 font-label-sm text-label-sm text-on-surface-variant">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-secondary" /> {view.present.label}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-error" /> {view.absent.label}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim" /> {view.leave.label}
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <p className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-semibold">Section Breakdown</p>
          {view.sections.map((section) => (
            <div key={section.name}>
              <div className="flex justify-between font-body-sm text-body-sm text-on-surface mb-1">
                <span>{section.name}</span>
                <span className="font-semibold text-secondary">{section.pct}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                <div className="bg-secondary h-full" style={{ width: `${section.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 p-2.5 rounded-lg bg-surface-container-low flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-on-surface-variant min-w-0">
          <Icon name="sms" className="text-[16px] text-primary shrink-0" />
          <span className="font-body-sm text-body-sm truncate">{view.smsNote}</span>
        </div>
        <span className="font-label-sm text-label-sm text-secondary font-semibold shrink-0 ml-2">Delivered</span>
      </div>
    </div>
  );
}
