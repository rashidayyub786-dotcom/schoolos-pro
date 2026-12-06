import Icon from '../ui/Icon';

type Tone = 'primary' | 'secondary' | 'tertiary';

// Full class names are written out so Tailwind can find them.
const toneClasses: Record<Tone, string> = {
  primary: 'group-hover:bg-primary-container text-primary-container group-hover:text-on-primary',
  secondary: 'group-hover:bg-secondary text-secondary group-hover:text-on-secondary',
  tertiary: 'group-hover:bg-tertiary-container text-tertiary group-hover:text-on-tertiary',
};

const actions: { icon: string; title: string; subtitle: string; tone: Tone }[] = [
  { icon: 'person_add', title: 'Add Student', subtitle: 'Form B & Bio', tone: 'primary' },
  { icon: 'badge', title: 'Add Teacher', subtitle: 'Faculty Roster', tone: 'secondary' },
  { icon: 'payments', title: 'Collect Fee', subtitle: 'Quick Voucher', tone: 'primary' },
  { icon: 'how_to_reg', title: 'Mark Attendance', subtitle: 'Manual Override', tone: 'secondary' },
  { icon: 'fact_check', title: 'Create Exam', subtitle: 'Date-sheet & SLOs', tone: 'tertiary' },
  { icon: 'edit_document', title: 'Generate Paper', subtitle: 'Auto Composer', tone: 'primary' },
];

export default function QuickActions() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pb-space-xl">
      {actions.map((action) => (
        <button
          key={action.title}
          className="group p-2.5 bg-surface-container-lowest hover:bg-surface-container-low rounded-xl shadow-sm transition-all flex items-center gap-2.5 text-left"
        >
          <div
            className={`w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0 transition-colors ${toneClasses[action.tone]}`}
          >
            <Icon name={action.icon} className="text-[18px]" />
          </div>
          <div className="min-w-0">
            <div className="font-label-md text-label-md font-semibold text-on-surface truncate">{action.title}</div>
            <div className="font-label-sm text-label-sm text-outline truncate">{action.subtitle}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
