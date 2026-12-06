import Icon from '../ui/Icon';
import { circulars } from '../../data/mockDashboard';

export default function CircularsCard() {
  return (
    <div className="lg:col-span-4 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <Icon name="campaign" className="text-[20px] text-tertiary" />
            <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">Campus Circulars</h2>
          </div>
          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container text-tertiary">Internal</span>
        </div>

        <div className="mt-2 space-y-3">
          {circulars.map((circular) => (
            <div key={circular.title} className="p-3 rounded-lg bg-surface-container-low">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md font-bold text-on-surface">{circular.title}</span>
                <span className={`px-1.5 py-0.5 rounded font-label-sm text-label-sm ${circular.tagClass}`}>
                  {circular.tag}
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{circular.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="print" className="text-primary text-[20px]" />
          <span className="font-label-sm text-label-sm font-semibold text-on-surface">Print Today's Roll Sheet</span>
        </div>
        <button className="h-8 px-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-sm text-label-sm transition-colors font-semibold">
          Download PDF
        </button>
      </div>
    </div>
  );
}
