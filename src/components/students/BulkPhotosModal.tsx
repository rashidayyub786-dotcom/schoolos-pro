import { useState } from 'react';
import Modal, { fieldClass, ghostBtn, primaryBtn } from '../ui/Modal';
import { resizePhoto } from '../../lib/image';
import { matchFile, type Student } from '../../lib/students';

interface Item { file: string; photo: string; studentId: string }

export default function BulkPhotosModal({ students, onClose, onSave }: {
  students: Student[];
  onClose: () => void;
  onSave: (items: { studentId: string; photo: string }[], onProgress: (n: number) => void) => Promise<void>;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [working, setWorking] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function choose(files: FileList | null) {
    if (!files?.length) return;
    const out: Item[] = [];
    for (let i = 0; i < files.length; i++) {
      setWorking(`Preparing ${i + 1} / ${files.length}…`);
      try {
        out.push({ file: files[i].name, photo: await resizePhoto(files[i]), studentId: matchFile(files[i].name, students)?.studentId ?? '' });
      } catch { /* skip unreadable file */ }
    }
    setItems(out);
    setWorking('');
  }

  const ready = items.filter((i) => i.studentId);
  async function submit() {
    setBusy(true);
    try {
      await onSave(ready.map(({ studentId, photo }) => ({ studentId, photo })), (n) => setWorking(`Saved ${n} / ${ready.length}`));
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
      setBusy(false);
    }
  }

  return (
    <Modal title="Upload many photos" onClose={onClose} wide>
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        Name each picture with the student's <b>GR number</b> (GR-0007.jpg) or <b>full name</b> (Ali Khan.jpg). Select all pictures together. Anything not matched can be picked by hand below.
      </p>
      <input type="file" accept="image/*" multiple onChange={(e) => choose(e.target.files)} />
      {working && <p className="font-body-sm text-body-sm text-on-surface-variant">{working}</p>}
      {items.length > 0 && (
        <>
          <p className="font-body-sm text-body-sm text-on-surface">{ready.length} matched, {items.length - ready.length} need your choice</p>
          <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
            {items.map((item, idx) => (
              <div key={item.file + idx} className="flex items-center gap-2">
                <img src={item.photo} alt="" className="h-12 w-10 rounded object-cover shrink-0" />
                <span className="font-body-sm text-body-sm truncate w-28 shrink-0">{item.file}</span>
                <select
                  className={`${fieldClass} ${item.studentId ? '' : 'ring-1 ring-error'}`}
                  value={item.studentId}
                  onChange={(e) => setItems((old) => old.map((o, j) => (j === idx ? { ...o, studentId: e.target.value } : o)))}
                >
                  <option value="">— skip this picture —</option>
                  {students.map((s) => <option key={s.studentId} value={s.studentId}>{s.studentId} • {s.name} ({s.className}{s.section})</option>)}
                </select>
              </div>
            ))}
          </div>
        </>
      )}
      {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
      <div className="flex gap-2 justify-end">
        <button className={ghostBtn} onClick={onClose}>Cancel</button>
        <button disabled={busy || !ready.length} className={primaryBtn} onClick={submit}>{busy ? working || 'Saving…' : `Save ${ready.length} photos`}</button>
      </div>
    </Modal>
  );
}
