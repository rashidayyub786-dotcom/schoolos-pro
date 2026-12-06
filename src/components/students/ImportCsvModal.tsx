import { useMemo, useState } from 'react';
import Modal, { fieldClass, ghostBtn, primaryBtn } from '../ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { campuses, emptyStudent, parseCsv, type StudentInput } from '../../lib/students';

export default function ImportCsvModal({ onClose, onSave }: { onClose: () => void; onSave: (rows: StudentInput[]) => Promise<void> }) {
  const { user } = useAuth();
  const ownCampus = user && user.role !== 'principal' && user.campus !== 'All' ? user.campus : '';
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const parsed = useMemo(() => parseCsv(text, emptyStudent(ownCampus || campuses[0])), [text, ownCampus]);

  async function submit() {
    setBusy(true);
    try {
      await onSave(ownCampus ? parsed.rows.map((r) => ({ ...r, campus: ownCampus })) : parsed.rows);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
      setBusy(false);
    }
  }

  return (
    <Modal title="Import from Excel / CSV" onClose={onClose} wide>
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        In Excel select your table, copy it and paste below (or choose a .csv file). First row must be headings such as
        <b> Name, Father, Phone, Class, Section, Campus, DOB, Gender, GR</b>.
      </p>
      <input type="file" accept=".csv,text/csv,.txt" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()); }} />
      <textarea className={`${fieldClass} h-40 py-2`} placeholder="Paste rows here" value={text} onChange={(e) => setText(e.target.value)} />
      {parsed.unknown.length > 0 && <p className="font-body-sm text-body-sm text-on-surface-variant">Ignored columns: {parsed.unknown.join(', ')}</p>}
      {parsed.rows.length > 0 && (
        <p className="font-body-sm text-body-sm text-on-surface">{parsed.rows.length} students found. First: {parsed.rows[0].name} ({parsed.rows[0].className} {parsed.rows[0].section}, {parsed.rows[0].campus})</p>
      )}
      {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
      <div className="flex gap-2 justify-end">
        <button className={ghostBtn} onClick={onClose}>Cancel</button>
        <button disabled={busy || !parsed.rows.length} className={primaryBtn} onClick={submit}>{busy ? 'Saving…' : `Import ${parsed.rows.length} students`}</button>
      </div>
    </Modal>
  );
}
