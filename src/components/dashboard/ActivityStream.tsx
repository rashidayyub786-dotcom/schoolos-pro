import Icon from '../ui/Icon';
import { activities } from '../../data/mockDashboard';
import type { Segment } from '../../types/dashboard';

function renderSegment(segment: Segment, index: number) {
  if (typeof segment === 'string') return <span key={index}>{segment}</span>;
  if ('strong' in segment) return <strong key={index}>{segment.strong}</strong>;
  return (
    <span key={index} className="font-mono">
      {segment.mono}
    </span>
  );
}

export default function ActivityStream() {
  return (
    <div className="lg:col-span-8 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm">
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <Icon name="history_toggle_off" className="text-[20px] text-primary" />
          <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
            Campus Activity & Operations Stream
          </h2>
        </div>
        <span className="font-label-sm text-label-sm text-secondary font-semibold flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-ping" />
          Live Sync Active
        </span>
      </div>

      <div className="mt-2 divide-y divide-surface-container">
        {activities.map((item) => (
          <div key={item.title} className="py-3 flex items-start gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${item.iconWrapClass}`}>
              <Icon name={item.icon} className="text-[16px]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md font-bold text-on-surface">{item.title}</span>
                <span className="font-label-sm text-label-sm text-outline">{item.time}</span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mt-0.5 truncate">
                {item.body.map(renderSegment)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
