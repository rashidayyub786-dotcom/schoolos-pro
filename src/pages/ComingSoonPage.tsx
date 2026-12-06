import { useLocation } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import { navGroups } from '../config/navigation';

// Temporary page shown for modules we have not built yet.
export default function ComingSoonPage() {
  const { pathname } = useLocation();
  const item = navGroups.flatMap((group) => group.items).find((entry) => entry.path === pathname);

  return (
    <div className="py-space-xl">
      <div className="bg-surface-container-lowest p-space-xl rounded-xl shadow-sm flex flex-col items-center text-center gap-2">
        <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center text-primary-container">
          <Icon name={item?.icon ?? 'construction'} className="text-[26px]" />
        </div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">{item?.label ?? 'Page not found'}</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          {item ? 'This module will be built in a later phase.' : 'This page does not exist.'}
        </p>
      </div>
    </div>
  );
}
