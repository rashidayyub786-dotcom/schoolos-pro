import Icon from '../ui/Icon';
import { kpis } from '../../data/mockDashboard';

const card = 'bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between relative overflow-hidden group';
const label = 'font-label-md text-label-md uppercase tracking-wider text-outline font-semibold';
const value = 'font-numeric-lg text-numeric-lg font-bold text-on-surface';

export default function KpiCards() {
  const { enrolled, faculty, attendance, fees } = kpis;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md pb-space-xl">
      {/* Total enrolled */}
      <div className={card}>
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className={label}>Total Enrolled</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className={value}>{enrolled.total}</span>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container text-primary font-semibold">
                {enrolled.change}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary-container shrink-0">
            <Icon name="school" className="text-[22px]" />
          </div>
        </div>
        <div className="mt-4 pt-3 flex flex-col gap-1.5">
          <div className="flex justify-between items-center font-label-sm text-label-sm">
            <span className="text-on-surface-variant font-medium">Capacity Utilization</span>
            <span className="text-on-surface font-bold">{enrolled.capacity}</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
            <div className="bg-primary-container h-full rounded-full" style={{ width: `${enrolled.capacityPct}%` }} />
          </div>
        </div>
      </div>

      {/* Teaching faculty */}
      <div className={card}>
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className={label}>Teaching Faculty</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className={value}>{faculty.total}</span>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container font-semibold">
                {faculty.ratio}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-secondary-container/50 flex items-center justify-center text-secondary shrink-0">
            <Icon name="groups" className="text-[22px]" />
          </div>
        </div>
        <div className="mt-4 pt-3 flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span className="flex items-center gap-1.5 text-secondary">
            <span className="w-2 h-2 rounded-full bg-secondary" />
            {faculty.onDuty}
          </span>
          <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container font-medium">{faculty.leave}</span>
        </div>
      </div>

      {/* Daily attendance */}
      <div className={card}>
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className={label}>Daily Student Attendance</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className={value}>{attendance.rate}</span>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container font-semibold">
                {attendance.change}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-secondary-container/40 flex items-center justify-center text-secondary shrink-0">
            <Icon name="fingerprint" className="text-[22px]" />
          </div>
        </div>
        <div className="mt-4 pt-3 flex items-center justify-between font-label-sm text-label-sm">
          <span className="text-on-surface font-semibold">{attendance.present}</span>
          <span className="text-error font-medium">{attendance.absent}</span>
          <span className="text-tertiary">{attendance.leave}</span>
        </div>
      </div>

      {/* Fee recovery */}
      <div className={card}>
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className={label}>{fees.monthLabel}</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className={value}>{fees.collected}</span>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-high text-primary font-semibold">
                {fees.received}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shrink-0">
            <Icon name="account_balance_wallet" className="text-[22px]" />
          </div>
        </div>
        <div className="mt-4 pt-3 flex justify-between items-center font-label-sm text-label-sm">
          <span className="text-on-surface-variant">
            Outstanding: <span className="font-semibold text-error font-mono">{fees.outstanding}</span>
          </span>
          <span className="text-secondary font-semibold">{fees.growth}</span>
        </div>
      </div>
    </div>
  );
}
