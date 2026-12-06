import { useMemo, useState } from 'react';
import Modal, { fieldClass, ghostBtn, primaryBtn } from '../../components/ui/Modal';
import StaffFormModal from '../../components/attendance/StaffFormModal';
import AdmissionsTable from '../../components/dashboard/AdmissionsTable';
import Icon from '../../components/ui/Icon';
import { useStaff } from '../../hooks/useAttendance';
import { useStudents } from '../../hooks/useStudents';
import { useAuth } from '../../context/AuthContext';
import { printQrCards, type Staff } from '../../lib/attendance';
import { campuses } from '../../lib/students';
import { waLink } from '../../lib/print';

export function TeachersPage() {
  const { user } = useAuth();
  const own = user && user.role !== 'principal' && user.campus !== 'All' ? user.campus : '';
  const { staff, saveStaff, loading } = useStaff();
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState<Staff | null>(null);
  const [q, setQ] = useState('');
  const [campus, setCampus] = useState(own);
  const [msg, setMsg] = useState('');
  const shown = staff.filter((s) => (!campus || s.campus === campus) && (!q || `${s.name} ${s.staffId} ${s.designation}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Teachers & Staff</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{staff.filter((s) => s.status === 'active').length} active staff</p>
        </div>
        <div className="flex gap-2">
          <button className={`${primaryBtn} !h-9 !px-3`} onClick={() => setAdd(true)}>Add staff</button>
          <button className={`${ghostBtn} !h-9 !px-3`} onClick={() => printQrCards(shown.map((s) => ({ id: s.staffId, name: s.name, sub: s.designation }))).catch((e: Error) => setMsg(e.message))}>Print QR cards</button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 max-w-lg">
        <input className={fieldClass} placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={fieldClass} value={campus} disabled={!!own} onChange={(e) => setCampus(e.target.value)}><option value="">All campuses</option>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      {msg && <p className="font-body-sm text-body-sm text-error">{msg}</p>}
      {loading && <p className="font-body-sm text-body-sm">Loading…</p>}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-outline-variant/10">
        {shown.map((s) => (
          <div key={s.staffId} className="flex flex-wrap items-center gap-3 px-space-md py-2">
            <div className="flex-1 min-w-[160px]">
              <div className="font-label-lg text-label-lg">{s.name} {s.status === 'left' && <span className="text-error">(left)</span>}</div>
              <div className="font-body-sm text-body-sm text-on-surface-variant">{s.staffId} • {s.designation} • {s.campus} • {s.phone}</div>
            </div>
            {s.phone && <a className="text-secondary font-semibold font-body-sm text-body-sm" target="_blank" rel="noreferrer" href={waLink(s.phone, '')}>WhatsApp</a>}
            <button className="text-primary font-semibold font-body-sm text-body-sm" onClick={() => setEdit(s)}>Edit</button>
          </div>
        ))}
        {!shown.length && <p className="py-8 text-center font-body-sm text-body-sm text-on-surface-variant">No staff yet. Use “Add staff”.</p>}
      </div>
      {add && <StaffFormModal onClose={() => setAdd(false)} onSave={saveStaff} />}
      {edit && <EditStaff s={edit} own={own} onClose={() => setEdit(null)} onSave={(x) => saveStaff([x])} />}
    </div>
  );
}

function EditStaff({ s, own, onClose, onSave }: { s: Staff; own: string; onClose: () => void; onSave: (s: Staff) => Promise<void> }) {
  const [f, setF] = useState(s);
  const [err, setErr] = useState('');
  const set = (k: keyof Staff, v: string) => setF((o) => ({ ...o, [k]: v }) as Staff);
  return (
    <Modal title={`Edit ${s.staffId}`} onClose={onClose}>
      <input className={fieldClass} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Name" />
      <input className={fieldClass} value={f.designation} onChange={(e) => set('designation', e.target.value)} placeholder="Designation" />
      <input className={fieldClass} value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="Phone" />
      <select className={fieldClass} value={f.campus} disabled={!!own} onChange={(e) => set('campus', e.target.value)}>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
      <select className={fieldClass} value={f.status} onChange={(e) => set('status', e.target.value)}><option value="active">Active</option><option value="left">Left</option></select>
      {err && <p className="font-body-sm text-body-sm text-error">{err}</p>}
      <div className="flex gap-2 justify-end">
        <button className={ghostBtn} onClick={onClose}>Cancel</button>
        <button className={primaryBtn} onClick={() => onSave(f).then(onClose).catch((e: Error) => setErr(e.message))}>Save</button>
      </div>
    </Modal>
  );
}

export function ParentsPage() {
  const { students } = useStudents();
  const [q, setQ] = useState('');
  const families = useMemo(() => {
    const map = new Map<string, { father: string; phone: string; kids: string[] }>();
    students.filter((s) => s.status === 'active').forEach((s) => {
      const key = s.phone ? s.phone.replace(/\D/g, '') : `${s.fatherName}-${s.studentId}`;
      const cur = map.get(key) ?? { father: s.fatherName, phone: s.phone, kids: [] };
      cur.kids.push(`${s.name} (${s.className} ${s.section})`);
      map.set(key, cur);
    });
    return [...map.values()].filter((f) => !q || `${f.father} ${f.phone} ${f.kids.join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  }, [students, q]);
  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Parents</h1>
      <p className="font-body-sm text-body-sm text-on-surface-variant">Built automatically from student records (same phone number = one family). {families.length} families.</p>
      <input className={`${fieldClass} max-w-sm`} placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-outline-variant/10">
        {families.map((f, i) => (
          <div key={i} className="flex flex-wrap items-center gap-3 px-space-md py-2">
            <div className="flex-1 min-w-[180px]"><div className="font-label-lg text-label-lg">{f.father || 'Parent'}</div><div className="font-body-sm text-body-sm text-on-surface-variant">{f.kids.join(', ')}</div></div>
            {f.phone && <><a className="text-primary font-semibold font-body-sm text-body-sm" href={`tel:${f.phone}`}><Icon name="call" className="text-[16px]" /> {f.phone}</a>
            <a className="text-secondary font-semibold font-body-sm text-body-sm" target="_blank" rel="noreferrer" href={waLink(f.phone, '')}>WhatsApp</a></>}
          </div>
        ))}
        {!families.length && <p className="py-8 text-center font-body-sm text-body-sm text-on-surface-variant">No parents yet. Add students first.</p>}
      </div>
    </div>
  );
}

export const AdmissionsPage = () => <div className="py-space-md"><AdmissionsTable /></div>;
