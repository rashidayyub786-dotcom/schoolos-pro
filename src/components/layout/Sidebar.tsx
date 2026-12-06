import { NavLink } from 'react-router-dom';
import Icon from '../ui/Icon';
import SchoolLogo from '../ui/SchoolLogo';
import { navGroups } from '../../config/navigation';
import { school } from '../../data/school';

const baseLink = 'flex items-center justify-between px-space-md py-2 transition-colors';
const activeLink = 'bg-primary-container text-on-primary font-label-lg rounded-xl shadow-sm';
const idleLink =
  'rounded-xl text-on-surface-variant hover:bg-surface-container-high/10 hover:text-surface-container-lowest';

export default function Sidebar({ open }: { open: boolean }) {
  return (
    <aside
      className={`fixed left-0 top-0 h-full w-[260px] bg-on-background text-inverse-on-surface z-50 flex flex-col justify-between border-r border-outline-variant/20 shadow-xl transition-transform duration-200 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
    >
      <div className="flex flex-col h-full overflow-hidden">
        {/* Logo and product name */}
        <div className="h-[68px] px-space-lg flex items-center justify-between border-b border-outline-variant/10 shrink-0">
          <div className="flex items-center gap-space-sm">
            <SchoolLogo />
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm font-bold text-surface-container-lowest tracking-tight">
                {school.productName}
              </span>
              <span className="font-label-sm text-label-sm text-surface-tint uppercase tracking-wider font-semibold">
                {school.version}
              </span>
            </div>
          </div>
        </div>

        {/* Menu */}
        <div className="flex-1 overflow-y-auto px-space-md py-space-sm space-y-space-lg">
          <nav className="space-y-space-lg">
            {navGroups.map((group) => (
              <div key={group.title} className="space-y-space-xs">
                <p className="px-space-sm font-label-sm text-label-sm text-outline uppercase tracking-wider font-semibold">
                  {group.title}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) => `${baseLink} ${isActive ? activeLink : idleLink}`}
                    >
                      <div className="flex items-center gap-space-sm">
                        <Icon name={item.icon} className="text-[18px]" />
                        <span className="font-label-lg text-label-lg">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="px-1.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* School name at the bottom */}
        <div className="p-space-md border-t border-outline-variant/10 shrink-0 bg-inverse-surface/40">
          <div className="flex items-start gap-space-sm">
            <Icon name="verified" className="text-surface-tint mt-0.5 text-[20px]" />
            <div className="overflow-hidden">
              <p className="font-label-md text-label-md text-surface-container-lowest truncate">{school.systemName}</p>
              <p className="font-body-sm text-body-sm text-outline truncate">{school.campusName}</p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-secondary-fixed" />
                <span className="font-label-sm text-label-sm text-secondary-fixed font-semibold">Sync: Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
