import Icon from '../ui/Icon';
import { school } from '../../data/school';
import { termLabel } from '../../data/mockDashboard';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function WelcomeBanner() {
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md pb-space-lg">
      <div className="flex flex-col">
        <div className="flex items-center gap-space-sm">
          <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
            {greeting()}, Principal
          </h1>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary mr-1.5 animate-pulse" />
            {termLabel}
          </span>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2 mt-1">
          <span>Here is your school’s performance overview.</span>
          <span className="w-1 h-1 rounded-full bg-outline-variant" />
          <span className="flex items-center gap-1 font-label-md text-label-md text-tertiary">
            <Icon name="schedule" className="text-[15px] text-tertiary" />
            {today} • {school.campusLong}
          </span>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-space-sm shrink-0">
        <button className="h-9 px-3.5 bg-surface-container-lowest hover:bg-surface-container-low text-on-surface-variant font-label-lg text-label-lg rounded-lg shadow-sm transition-all flex items-center gap-1.5">
          <Icon name="download" className="text-[18px] text-tertiary" />
          Export Executive Report
        </button>
        <button className="h-9 px-4 bg-primary-container hover:bg-primary text-on-primary font-label-lg text-label-lg rounded-lg shadow-sm transition-all flex items-center gap-1.5">
          <Icon name="person_add" className="text-[18px]" />
          + New Admission Entry
        </button>
      </div>
    </div>
  );
}
