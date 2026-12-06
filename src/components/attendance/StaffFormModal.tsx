import { useState } from 'react';
import Modal, { fieldClass, ghostBtn, primaryBtn } from '../ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { campuses } from '../../lib/students';
import type { StaffInput } from '../../lib/attendance';

export default function StaffFormModal({ onClose, onSave }: { onClose: () => void; onSave: (list: StaffInput[]) => Promise<void> }) {
  const { user } = useAuth();
  const own = user && user.role !== 'principal' && user.campus !== 'All' ? user.campus : '';
  const [campus, setCampus] = useState(own || campuses[0]);
  const [designation, setDesignation] = useState('Teacher');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  async function submit() {
    setBusy(true);
    try {
      await onSave(lines.map((l) => {
        const [name, phone] = l.split(/\s*,\s*/);
        return { name, phone: phone ?? '', designation, campus, status: 'active' as const };
      }));
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
      setBusy(false);
    }
  }

  return (
    <Modal title="Add staff / teachers" onClose={onClose}>
      <p className="font-body-sm text-body-sm text-on-surface-variant">One person per line. Phone is optional after a comma, e.g. <b>Mubashira, 0334-1234567</b></p>
      <select className={fieldClass} value={campus} disabled={!!own} onChange={(e) => setCampus(e.target.value)}>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
      <input className={fieldClass} placeholder="Designation (Teacher, Admin…)" value={designation} onChange={(e) => setDesignation(e.target.value)} />
      <textarea className={`${fieldClass} h-36 py-2`} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Ayesha\nMubashira, 0334-1234567'} />
      {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
      <div className="flex gap-2 justify-end">
        <button className={ghostBtn} onClick={onClose}>Cancel</button>
        <button disabled={busy || !lines.length} className={primaryBtn} onClick={submit}>{busy ? 'Saving…' : `Add ${lines.length}`}</button>
      </div>
    </Modal>
  );
}
