import Icon from '../ui/Icon';
import InstallButton from '../ui/InstallButton';
import { currentUser, school } from '../../data/school';
import { useAuth } from '../../context/AuthContext';
import { isLive } from '../../lib/api';

const roundIconButton =
  'h-9 w-9 rounded-lg border border-outline-variant/30 bg-surface flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors';

export default function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user, logout } = useAuth();
  const shownName = user?.name ?? currentUser.name;
  const shownRole = isLive && user ? `${user.role} • ${user.campus}` : currentUser.role;
  return (
    <header className="fixed top-0 left-0 lg:left-[260px] right-0 h-[68px] bg-surface-container-lowest border-b border-outline-variant/20 z-30 px-3 sm:px-6 flex items-center justify-between gap-2 shadow-sm">
      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0 max-w-3xl">
        {/* Phone menu button (hidden on wide screens) */}
        <button className={`lg:hidden shrink-0 ${roundIconButton}`} onClick={onMenu} aria-label="Open menu">
          <Icon name="menu" className="text-[20px]" />
        </button>
        {/* Search */}
        <div className="relative flex-1 min-w-0 lg:min-w-[250px] max-w-md">
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-outline" />
          <input
            className="w-full h-[36px] pl-9 pr-14 bg-surface rounded-lg border border-outline-variant/50 font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container"
            placeholder="Search students, roll no, GR no, vouchers..."
            type="text"
          />
          <span className="hidden md:block whitespace-nowrap absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-surface-container font-label-sm text-label-sm text-tertiary font-semibold">
            Ctrl + K
          </span>
        </div>
        <div className="h-6 w-px bg-outline-variant/30 hidden min-[1400px]:block" />

        {/* School / campus / session selectors */}
        <div className="hidden min-[1400px]:flex items-center gap-3 shrink-0">
          <div className="hidden min-[1700px]:flex items-center gap-1.5 bg-surface px-2.5 py-1 rounded-lg border border-outline-variant/30">
            <Icon name="apartment" className="text-[16px] text-tertiary" />
            <span className="font-label-md text-label-md text-on-surface truncate max-w-[190px]">{school.systemName}</span>
            <Icon name="expand_more" className="text-[16px] text-outline" />
          </div>
          <div className="flex items-center gap-1.5 bg-surface px-2.5 py-1 rounded-lg border border-outline-variant/30">
            <Icon name="location_on" className="text-[16px] text-tertiary" />
            <span className="font-label-md text-label-md text-on-surface truncate max-w-[150px]">{school.campusLong}</span>
            <Icon name="expand_more" className="text-[16px] text-outline" />
          </div>
          <div className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1 rounded-lg border border-outline-variant/30">
            <Icon name="event_repeat" className="text-[16px] text-secondary" />
            <span className="font-label-md text-label-md text-secondary font-semibold whitespace-nowrap">
              Session {school.session} (Active)
            </span>
            <Icon name="expand_more" className="text-[16px] text-outline" />
          </div>
        </div>
      </div>

      {/* Right side: buttons and profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <InstallButton />
        <button className="hidden sm:flex h-9 w-9 rounded-lg bg-primary-container text-on-primary flex items-center justify-center hover:bg-primary transition-colors shadow-sm">
          <Icon name="add" className="text-[20px]" />
        </button>
        <button className={`relative ${roundIconButton}`}>
          <Icon name="notifications" className="text-[20px]" />
          <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-error text-on-error font-label-sm text-label-sm flex items-center justify-center leading-none">
            3
          </span>
        </button>
        <button className={`hidden sm:flex ${roundIconButton}`}>
          <Icon name="chat_bubble" className="text-[20px]" />
        </button>
        <div className="hidden sm:block h-6 w-px bg-outline-variant/30" />
        <div className="flex items-center gap-2.5 pl-1 cursor-pointer group">
          <div className="w-8 h-8 rounded-full border border-outline-variant/40 bg-primary-fixed text-primary font-bold flex items-center justify-center text-xs">
            {shownName.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
          </div>
          <div className="hidden xl:flex flex-col text-left">
            <span className="font-label-lg text-label-lg text-on-surface leading-snug group-hover:text-primary-container transition-colors">
              {shownName}
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant leading-none">{shownRole}</span>
          </div>
          {isLive ? (
            <button type="button" onClick={logout} aria-label="Sign out" className="text-outline hover:text-on-surface"><Icon name="logout" className="text-[18px]" /></button>
          ) : (
            <Icon name="expand_more" className="text-[18px] text-outline group-hover:text-on-surface transition-colors" />
          )}
        </div>
      </div>
    </header>
  );
}
