import { useMemo, useState } from 'react';
import Modal, { fieldClass, ghostBtn, primaryBtn } from '../ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { campuses, classOptions, emptyStudent, parseNamesList, sectionOptions, type StudentInput } from '../../lib/students';

export default function BulkNamesModal({ onClose, onSave }: { onClose: () => void; onSave: (rows: StudentInput[]) => Promise<void> }) {
  const { user } = useAuth();
  const ownCampus = user && user.role !== 'principal' && user.campus !== 'All' ? user.campus : '';
  const [campus, setCampus] = useState(ownCampus || campuses[0]);
  const [className, setClassName] = useState('Grade 1');
  const [section, setSection] = useState('A');
  const [gender, setGender] = useState('Male');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useMemo(() => parseNamesList(text), [text]);

  async function submit() {
    if (!list.length) return setError('Type or paste at least one name');
    setBusy(true);
    try {
      await onSave(list.map((r) => ({ ...emptyStudent(campus), ...r, className, section, gender })));
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
      setBusy(false);
    }
  }

  return (
    <Modal title="Add many students by name" onClose={onClose} wide>
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        Choose the class once, then paste one student per line. Optional father name after a comma, e.g. <b>Ali Khan, Ahmed Khan</b>
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <select className={fieldClass} value={campus} disabled={!!ownCampus} onChange={(e) => setCampus(e.target.value)}>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={fieldClass} value={className} onChange={(e) => setClassName(e.target.value)}>{classOptions.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={fieldClass} value={section} onChange={(e) => setSection(e.target.value)}>{sectionOptions.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={fieldClass} value={gender} onChange={(e) => setGender(e.target.value)}><option>Male</option><option>Female</option></select>
      </div>
      <textarea className={`${fieldClass} h-48 py-2`} placeholder={'Ali Khan, Ahmed Khan\nSara Bibi, Imran Shah\n…'} value={text} onChange={(e) => setText(e.target.value)} />
      <p className="font-body-sm text-body-sm text-on-surface-variant">{list.length} students ready</p>
      {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
      <div className="flex gap-2 justify-end">
        <button className={ghostBtn} onClick={onClose}>Cancel</button>
        <button disabled={busy || !list.length} className={primaryBtn} onClick={submit}>{busy ? 'Saving…' : `Add ${list.length} students`}</button>
      </div>
    </Modal>
  );
}
