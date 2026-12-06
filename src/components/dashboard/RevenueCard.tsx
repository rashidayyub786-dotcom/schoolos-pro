import Icon from '../ui/Icon';
import { gateways, revenue } from '../../data/mockDashboard';

export default function RevenueCard() {
  return (
    <div className="lg:col-span-4 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <Icon name="price_check" className="text-[20px] text-primary" />
            <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">Revenue Recovery</h2>
          </div>
          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container font-semibold">
            {revenue.cycle}
          </span>
        </div>

        <div className="pt-1">
          <div className="flex items-center justify-between text-xs font-medium text-on-surface-variant">
            <span>{revenue.target}</span>
            <span>{revenue.collected}</span>
          </div>
          <div className="w-full h-3 rounded-full bg-surface-container mt-1.5 overflow-hidden flex">
            <div className="bg-primary-container h-full" style={{ width: `${revenue.collectedPct}%` }} />
            <div className="bg-error-container h-full" style={{ width: `${revenue.outstandingPct}%` }} />
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-semibold">Deposit Gateways</span>
          {gateways.map((gateway) => (
            <div key={gateway.name} className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low">
              <div className="flex items-center gap-2">
                <Icon name={gateway.icon} className={`text-[18px] ${gateway.iconClass}`} />
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md text-on-surface font-semibold">{gateway.name}</span>
                  <span className="font-label-sm text-label-sm text-outline">{gateway.note}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="font-label-md text-label-md font-bold text-on-surface font-mono">{gateway.amount}</span>
                <span className={`block font-label-sm text-label-sm ${gateway.shareClass}`}>{gateway.share}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button className="mt-4 w-full py-2 bg-error-container hover:bg-error/20 text-on-error-container font-label-sm text-label-sm rounded-lg flex items-center justify-center gap-1.5 transition-colors font-semibold">
        <Icon name="notifications_active" className="text-[16px]" />
        {revenue.reminderLabel}
      </button>
    </div>
  );
}
