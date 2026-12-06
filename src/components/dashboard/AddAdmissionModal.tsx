import { useState, type FormEvent } from 'react';
import { campuses, feeOptions, groupOptions, type AdmissionInput } from '../../lib/admissions';
import { useAuth } from '../../context/AuthContext';

const field =
  'w-full h-10 px-3 bg-surface rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container';

interface Props {
  onClose: () => void;
  onSave: (input: AdmissionInput) => Promise<void>;
}

export default function AddAdmissionModal({ onClose, onSave }: Props) {
  const { user } = useAuth();
  const ownCampus = user && user.campus !== 'All' && user.role !== 'principal' ? user.campus : '';
  const [form, setForm] = useState<AdmissionInput>({
    name: '',
    parent: '',
    className: '',
    classNote: '',
    group: 'primary',
    campus: ownCampus || campuses[0],
    feeState: 'pending',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof AdmissionInput>(key: K, value: AdmissionInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.parent.trim() || !form.className.trim()) {
      setError('Student name, father name and class are required');
      return;
    }
    setBusy(true);
    try {
      await onSave(form);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-space-md" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-surface-container-lowest rounded-xl p-space-lg flex flex-col gap-space-sm">
        <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">New Admission</h2>
        <input className={field} placeholder="Student name" value={form.name} onChange={(e) => set('name', e.target.value)} />
        <input className={field} placeholder="Father name" value={form.parent} onChange={(e) => set('parent', e.target.value)} />
        <input className={field} placeholder="Class (e.g. Grade 9)" value={form.className} onChange={(e) => set('className', e.target.value)} />
        <input className={field} placeholder="Note (e.g. Science, Section A) – optional" value={form.classNote} onChange={(e) => set('classNote', e.target.value)} />
        <select className={field} value={form.group} onChange={(e) => set('group', e.target.value as AdmissionInput['group'])}>
          {groupOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select className={field} value={form.campus} disabled={!!ownCampus} onChange={(e) => set('campus', e.target.value)}>
          {campuses.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className={field} value={form.feeState} onChange={(e) => set('feeState', e.target.value as AdmissionInput['feeState'])}>
          {feeOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
        <div className="flex gap-2 justify-end pt-1">
          <button type="button" onClick={onClose} className="h-10 px-4 rounded-lg bg-surface-container-high text-on-surface">Cancel</button>
          <button disabled={busy} className="h-10 px-4 rounded-lg bg-primary text-on-primary font-semibold disabled:opacity-60">{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}
