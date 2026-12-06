import { useRef, useState, type FormEvent } from 'react';
import Modal, { fieldClass, ghostBtn, primaryBtn } from '../ui/Modal';
import StudentAvatar from './StudentAvatar';
import { useAuth } from '../../context/AuthContext';
import { resizePhoto } from '../../lib/image';
import { campuses, classOptions, sectionOptions, type Student, type StudentInput } from '../../lib/students';

interface Props {
  initial: StudentInput;
  photo?: string;
  onClose: () => void;
  onSave: (student: StudentInput, photo?: string) => Promise<void>;
}

export default function StudentFormModal({ initial, photo, onClose, onSave }: Props) {
  const { user } = useAuth();
  const ownCampus = user && user.role !== 'principal' && user.campus !== 'All' ? user.campus : '';
  const [form, setForm] = useState<StudentInput>({ ...initial, campus: ownCampus || initial.campus });
  const [newPhoto, setNewPhoto] = useState<string | undefined>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Student>(key: K, value: Student[K]) => setForm((f) => ({ ...f, [key]: value }));
  const editing = !!initial.studentId;

  async function pick(file?: File) {
    if (!file) return;
    try {
      setNewPhoto(await resizePhoto(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Photo problem');
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.name.trim()) return setError('Student name is required');
    setBusy(true);
    try {
      await onSave(form, newPhoto);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
      setBusy(false);
    }
  }

  return (
    <Modal title={editing ? `Edit ${initial.studentId}` : 'Add Student'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
        <div className="sm:col-span-2 flex items-center gap-3">
          <StudentAvatar name={form.name || '?'} src={newPhoto ?? photo} size={72} />
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
          <button type="button" className={ghostBtn} onClick={() => fileRef.current?.click()}>Take / choose photo</button>
        </div>
        <input className={fieldClass} placeholder="Student name *" value={form.name} onChange={(e) => set('name', e.target.value)} />
        <input className={fieldClass} placeholder="Father name" value={form.fatherName} onChange={(e) => set('fatherName', e.target.value)} />
        <input className={fieldClass} placeholder="Phone / WhatsApp" inputMode="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        <input className={fieldClass} type="date" title="Date of birth" value={form.dob} onChange={(e) => set('dob', e.target.value)} />
        <select className={fieldClass} value={form.gender} onChange={(e) => set('gender', e.target.value)}>
          <option>Male</option><option>Female</option>
        </select>
        <input className={fieldClass} placeholder="B-Form / CNIC" value={form.bform} onChange={(e) => set('bform', e.target.value)} />
        <select className={fieldClass} value={form.campus} disabled={!!ownCampus} onChange={(e) => set('campus', e.target.value)}>
          {campuses.map((c) => <option key={c}>{c}</option>)}
        </select>
        <div className="flex gap-2">
          <select className={fieldClass} value={form.className} onChange={(e) => set('className', e.target.value)}>
            {classOptions.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className={`${fieldClass} !w-20`} value={form.section} onChange={(e) => set('section', e.target.value)}>
            {sectionOptions.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <input className={`${fieldClass} sm:col-span-2`} placeholder="Address" value={form.address} onChange={(e) => set('address', e.target.value)} />
        <input className={`${fieldClass} sm:col-span-2`} placeholder="Remarks" value={form.remarks} onChange={(e) => set('remarks', e.target.value)} />
        {editing && (
          <select className={fieldClass} value={form.status} onChange={(e) => set('status', e.target.value as Student['status'])}>
            <option value="active">Active</option><option value="left">Left / Struck off</option>
          </select>
        )}
        {error && <p className="sm:col-span-2 font-body-sm text-body-sm text-error">{error}</p>}
        <div className="sm:col-span-2 flex gap-2 justify-end">
          <button type="button" className={ghostBtn} onClick={onClose}>Cancel</button>
          <button disabled={busy} className={primaryBtn}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}
