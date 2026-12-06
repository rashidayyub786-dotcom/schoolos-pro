import { useMemo, useState } from 'react';
import Icon from '../components/ui/Icon';
import { fieldClass, ghostBtn, primaryBtn } from '../components/ui/Modal';
import StudentAvatar from '../components/students/StudentAvatar';
import QrScannerModal from '../components/attendance/QrScannerModal';
import StaffFormModal from '../components/attendance/StaffFormModal';
import { useStudents } from '../hooks/useStudents';
import { useAttendance, useStaff } from '../hooks/useAttendance';
import { useAuth } from '../context/AuthContext';
import { isLive } from '../lib/api';
import { campuses, classOptions, sectionOptions } from '../lib/students';
import { nowTime, printQrCards, statusInfo, todayStr, type AttRecord, type AttStatus, type Kind } from '../lib/attendance';

interface Person { id: string; name: string; sub: string; campus: string; className?: string; section?: string; photo?: string }

export default function AttendancePage() {
  const { user } = useAuth();
  const own = user && user.role !== 'principal' && user.campus !== 'All' ? user.campus : '';
  const [kind, setKind] = useState<Kind>('student');
  const [date, setDate] = useState(todayStr());
  const [campus, setCampus] = useState(own || '');
  const [className, setClassName] = useState('');
  const [section, setSection] = useState('');
  const [dialog, setDialog] = useState<null | 'scan' | 'staff'>(null);
  const [draft, setDraft] = useState<Record<string, AttRecord>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const { students, photos } = useStudents();
  const { staff, saveStaff } = useStaff();
  const { records, loading, error, save } = useAttendance(kind, date);

  const people: Person[] = useMemo(() => {
    if (kind === 'staff') {
      return staff.filter((s) => s.status === 'active' && (!campus || s.campus === campus))
        .map((s) => ({ id: s.staffId, name: s.name, sub: s.designation, campus: s.campus }));
    }
    return students.filter((s) => s.status === 'active' && (!campus || s.campus === campus) && (!className || s.className === className) && (!section || s.section === section))
      .map((s) => ({ id: s.studentId, name: s.name, sub: `${s.className} ${s.section}`, campus: s.campus, className: s.className, section: s.section, photo: photos[s.studentId] }));
  }, [kind, students, staff, photos, campus, className, section]);

  const merged = { ...records, ...draft };
  const dirty = Object.keys(draft).length;
  const count = (st: AttStatus) => people.filter((p) => merged[p.id]?.status === st).length;
  const unmarked = people.filter((p) => !merged[p.id]).length;

  const mark = (id: string, status: AttStatus) =>
    setDraft((d) => ({ ...d, [id]: { personId: id, status, inTime: merged[id]?.inTime ?? '', outTime: merged[id]?.outTime ?? '', method: 'manual' } }));

  const allPresent = () =>
    setDraft((d) => ({ ...d, ...Object.fromEntries(people.filter((p) => !merged[p.id]).map((p) => [p.id, { personId: p.id, status: 'P' as AttStatus, inTime: '', outTime: '', method: 'manual' as const }])) }));

  async function saveDraft() {
    setBusy(true);
    setMessage('');
    try {
      await save(Object.values(draft));
      setDraft({});
      setMessage('Attendance saved');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setBusy(false);
    }
  }

  // Called for every QR the camera reads.
  const onScan = (code: string): string | null => {
    const all: Person[] = kind === 'staff'
      ? staff.map((s) => ({ id: s.staffId, name: s.name, sub: '', campus: s.campus }))
      : students.map((s) => ({ id: s.studentId, name: s.name, sub: '', campus: s.campus }));
    const who = all.find((p) => p.id.toLowerCase() === code.toLowerCase());
    if (!who) return null;
    const prev = merged[who.id];
    const time = nowTime();
    let rec: AttRecord;
    let text: string;
    if (kind === 'staff' && prev?.inTime && prev.status === 'P') {
      rec = { ...prev, outTime: time, method: 'qr' };
      text = `${who.name} – check-out ${time}`;
    } else {
      rec = { personId: who.id, status: 'P', inTime: prev?.inTime || time, outTime: prev?.outTime ?? '', method: 'qr' };
      text = `${who.name} – ${kind === 'staff' ? 'check-in' : 'present'} ${time}`;
    }
    setDraft((d) => { const { [who.id]: _x, ...rest } = d; return rest; });
    void save([rec]).catch((e: Error) => setMessage(e.message));
    return text;
  };

  const btn = `${ghostBtn} !h-9 !px-3 flex items-center gap-1 whitespace-nowrap`;

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-sm">
        <div>
          <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Attendance</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {(['P', 'A', 'L', 'LV'] as AttStatus[]).map((s) => `${statusInfo[s].label} ${count(s)}`).join(' • ')} • Not marked {unmarked}
            {!isLive && ' • Demo mode'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={`${primaryBtn} !h-9 !px-3 flex items-center gap-1`} onClick={() => setDialog('scan')}><Icon name="qr_code_scanner" className="text-[18px]" />Scan QR</button>
          <button className={btn} onClick={allPresent}><Icon name="done_all" className="text-[18px]" />All present</button>
          <button className={btn} onClick={() => printQrCards(people).catch((e: Error) => setMessage(e.message))} disabled={!people.length}><Icon name="print" className="text-[18px]" />Print QR cards</button>
          {kind === 'staff' && <button className={btn} onClick={() => setDialog('staff')}><Icon name="person_add" className="text-[18px]" />Add staff</button>}
        </div>
      </div>

      <div className="flex gap-2">
        {(['student', 'staff'] as Kind[]).map((k) => (
          <button key={k} onClick={() => { setKind(k); setDraft({}); }} className={`h-9 px-4 rounded-lg font-semibold ${kind === k ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface'}`}>
            {k === 'student' ? 'Students' : 'Teachers & Staff'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
        <input className={fieldClass} type="date" max={todayStr()} value={date} onChange={(e) => { setDate(e.target.value || todayStr()); setDraft({}); }} />
        <select className={fieldClass} value={campus} disabled={!!own} onChange={(e) => setCampus(e.target.value)}><option value="">All campuses</option>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
        {kind === 'student' && (
          <>
            <select className={fieldClass} value={className} onChange={(e) => setClassName(e.target.value)}><option value="">All classes</option>{classOptions.map((c) => <option key={c}>{c}</option>)}</select>
            <select className={fieldClass} value={section} onChange={(e) => setSection(e.target.value)}><option value="">All sections</option>{sectionOptions.map((c) => <option key={c}>{c}</option>)}</select>
          </>
        )}
      </div>

      {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
      {loading && <p className="font-body-sm text-body-sm text-on-surface-variant">Loading…</p>}

      <div className="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-outline-variant/10">
        {people.map((p) => {
          const rec = merged[p.id];
          return (
            <div key={p.id} className="flex flex-wrap items-center gap-3 px-space-md py-2">
              <StudentAvatar name={p.name} src={p.photo} />
              <div className="flex-1 min-w-[140px]">
                <div className="font-label-lg text-label-lg text-on-surface">{p.name}</div>
                <div className="font-body-sm text-body-sm text-on-surface-variant">
                  {p.id} • {p.sub}{rec?.inTime && ` • in ${rec.inTime}`}{rec?.outTime && ` • out ${rec.outTime}`}{draft[p.id] && ' • unsaved'}
                </div>
              </div>
              <div className="flex gap-1">
                {(['P', 'A', 'L', 'LV'] as AttStatus[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => mark(p.id, s)}
                    className="h-9 min-w-[40px] px-2 rounded-lg font-bold text-sm border"
                    style={rec?.status === s ? { background: statusInfo[s].color, color: '#fff', borderColor: statusInfo[s].color } : { color: statusInfo[s].color, borderColor: '#cbd5e1' }}
                  >{s}</button>
                ))}
              </div>
            </div>
          );
        })}
        {!people.length && !loading && (
          <p className="py-10 text-center font-body-sm text-body-sm text-on-surface-variant">
            {kind === 'staff' ? 'No staff yet. Use “Add staff”.' : 'No students found. Add students in the Students module first.'}
          </p>
        )}
      </div>

      <div className="sticky bottom-3 flex items-center justify-end gap-3">
        {message && <span className="font-body-sm text-body-sm bg-surface-container-lowest rounded-lg px-3 py-2 shadow">{message}</span>}
        <button disabled={!dirty || busy} className={`${primaryBtn} shadow-lg`} onClick={saveDraft}>{busy ? 'Saving…' : dirty ? `Save ${dirty} changes` : 'Saved'}</button>
      </div>

      {dialog === 'scan' && <QrScannerModal title={kind === 'staff' ? 'Scan staff QR' : 'Scan student QR'} onScan={onScan} onClose={() => setDialog(null)} />}
      {dialog === 'staff' && <StaffFormModal onClose={() => setDialog(null)} onSave={saveStaff} />}
    </div>
  );
}
