import type { ReactNode } from 'react';

export const fieldClass =
  'w-full h-10 px-3 bg-surface rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container';
export const primaryBtn = 'h-10 px-4 rounded-lg bg-primary text-on-primary font-semibold disabled:opacity-60';
export const ghostBtn = 'h-10 px-4 rounded-lg bg-surface-container-high text-on-surface';

export default function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-space-md" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${wide ? 'max-w-2xl' : 'max-w-md'} max-h-[92vh] overflow-y-auto bg-surface-container-lowest rounded-xl p-space-lg flex flex-col gap-space-sm`}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-2xl leading-none text-on-surface-variant">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
