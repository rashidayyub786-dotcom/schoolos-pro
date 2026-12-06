import Icon from '../ui/Icon';
import { enrollmentMonths, enrollmentWings, retentionRate } from '../../data/mockDashboard';
import { school } from '../../data/school';

export default function EnrollmentCard() {
  return (
    <div className="lg:col-span-4 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <Icon name="bar_chart" className="text-[20px] text-secondary" />
            <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">Enrollment Spectrum</h2>
          </div>
          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container text-tertiary">
            Session {school.session.replace('20', '').replace('–20', '–')}
          </span>
        </div>

        <div className="pt-2">
          <div className="flex justify-between items-end h-28 w-full gap-2 px-1">
            {enrollmentMonths.map((month) => (
              <div key={month.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <span className={`font-label-sm text-label-sm ${month.active ? 'text-primary font-bold' : 'text-outline'}`}>
                  {month.value}
                </span>
                <div
                  className={`w-full rounded-t-sm ${month.active ? 'bg-primary-container' : 'bg-surface-container-high'}`}
                  style={{ height: `${month.heightPct}%` }}
                />
                <span className={`font-label-sm text-label-sm ${month.active ? 'text-primary font-bold' : 'text-outline'}`}>
                  {month.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4 pt-2">
          {enrollmentWings.map((wing) => (
            <div key={wing.label} className="p-2 rounded-lg bg-surface-container-low flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant">{wing.label}</span>
              <span className="font-numeric-md text-numeric-md font-bold text-on-surface mt-0.5">{wing.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-on-surface-variant">
        <span className="font-body-sm text-body-sm">
          Retention Rate: <strong className="text-secondary font-semibold">{retentionRate}</strong>
        </span>
        <a className="font-label-sm text-label-sm text-primary font-semibold hover:underline" href="#">
          Full Census Breakdown →
        </a>
      </div>
    </div>
  );
}
