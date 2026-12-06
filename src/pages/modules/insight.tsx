import { useEffect, useState, type ReactNode } from 'react';
import { fieldClass, primaryBtn } from '../../components/ui/Modal';
import { useStudents } from '../../hooks/useStudents';
import { useAttendance, useStaff } from '../../hooks/useAttendance';
import { money, num, useTable } from '../../hooks/useTable';
import { T } from '../../config/tables';
import { call, isLive } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { campuses } from '../../lib/students';
import { school } from '../../data/school';
import { API_URL } from '../../config/backend';

const today = () => new Date().toISOString().slice(0, 10);

function Bars({ title, data, fmt = (n: number) => String(n) }: { title: string; data: [string, number][]; fmt?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  return (
    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-2">
      <h3 className="font-label-lg text-label-lg font-bold">{title}</h3>
      {data.map(([k, v]) => (
        <div key={k} className="flex items-center gap-2 font-body-sm text-body-sm">
          <span className="w-28 shrink-0 truncate">{k}</span>
          <div className="flex-1 h-3 rounded-full bg-surface-container-high overflow-hidden"><div className="h-full rounded-full bg-primary" style={{ width: `${(v / max) * 100}%` }} /></div>
          <span className="w-24 text-right">{fmt(v)}</span>
        </div>
      ))}
      {!data.length && <p className="text-on-surface-variant font-body-sm text-body-sm">No data yet.</p>}
    </div>
  );
}

const Tile = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md"><div className="font-body-sm text-body-sm text-on-surface-variant">{label}</div><div className="font-headline-sm text-headline-sm font-bold">{value}</div></div>
);

export function ReportsPage() {
  const { students } = useStudents();
  const { staff } = useStaff();
  const vouchers = useTable(T.vouchers);
  const payments = useTable(T.payments);
  const loans = useTable(T.loans);
  const sAtt = useAttendance('student', today());
  const tAtt = useAttendance('staff', today());
  const active = students.filter((s) => s.status === 'active');
  const month = today().slice(0, 7);
  const by = <R,>(list: R[], key: (r: R) => string, val: (r: R) => number = () => 1): [string, number][] => {
    const m = new Map<string, number>();
    list.forEach((r) => m.set(key(r), (m.get(key(r)) ?? 0) + val(r)));
    return [...m.entries()];
  };
  const open = vouchers.rows.filter((v) => v.status !== 'carried' && v.status !== 'paid');
  const present = Object.values(sAtt.records).filter((r) => r.status === 'P' || r.status === 'L').length;
  const marked = Object.keys(sAtt.records).length;

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Reports & Analytics</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <Tile label="Active students" value={active.length} />
        <Tile label="Active staff" value={staff.filter((s) => s.status === 'active').length} />
        <Tile label="Student attendance today" value={marked ? `${Math.round((present / marked) * 100)}% (${present}/${marked})` : '–'} />
        <Tile label="Staff present today" value={Object.values(tAtt.records).filter((r) => r.status === 'P').length} />
        <Tile label="Fee collected today" value={money(payments.rows.filter((p) => p.date === today()).reduce((a, p) => a + num(p.amount), 0))} />
        <Tile label="Fee collected this month" value={money(payments.rows.filter((p) => p.date.slice(0, 7) === month).reduce((a, p) => a + num(p.amount), 0))} />
        <Tile label="Outstanding fee" value={money(open.reduce((a, v) => a + num(v.total) - num(v.paid), 0))} />
        <Tile label="Books out" value={loans.rows.filter((l) => l.status === 'issued').length} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-md">
        <Bars title="Students by campus" data={by(active, (s) => s.campus)} />
        <Bars title="Students by class" data={by(active, (s) => s.className)} />
        <Bars title="Fee collected by campus (this month)" data={by(payments.rows.filter((p) => p.date.slice(0, 7) === month), (p) => p.campus, (p) => num(p.amount))} fmt={money} />
        <Bars title="Outstanding fee by campus" data={by(open, (v) => v.campus, (v) => num(v.total) - num(v.paid))} fmt={money} />
        <Bars title="Staff by campus" data={by(staff.filter((s) => s.status === 'active'), (s) => s.campus)} />
        <Bars title="Boys / Girls" data={by(active, (s) => s.gender)} />
      </div>
    </div>
  );
}

interface UserRow { username: string; name: string; role: string; campus: string; active: string; hasPin: boolean; setupCode: string }

export function SettingsPage() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [f, setF] = useState({ username: '', name: '', role: 'admin', campus: campuses[0] });
  const [msg, setMsg] = useState('');
  const { token } = useAuth();
  const load = () => call<{ ok: boolean; rows: UserRow[] }>('listUsers', {}, token).then((r) => setUsers(r.rows)).catch((e: Error) => setMsg(e.message));
  useEffect(() => { if (isLive && user?.role === 'principal') void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = (u: Record<string, unknown>) =>
    call<{ ok: boolean; username: string; setupCode: string }>('saveUser', { user: u }, token)
      .then((r) => { setMsg(r.setupCode ? `User “${r.username}” – first-login code: ${r.setupCode} (give it to the person; they will choose their own PIN)` : 'Saved'); void load(); })
      .catch((e: Error) => setMsg(e.message));

  return (
    <div className="py-space-md flex flex-col gap-space-md max-w-3xl">
      <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Settings</h1>
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg font-body-sm text-body-sm flex flex-col gap-1">
        <b className="font-label-lg text-label-lg">School</b>
        <span>{school.systemName} • {school.location}</span><span>Session {school.session} • {school.productName} {school.version}</span>
        <span>Campuses: {campuses.join(', ')}</span>
        <span>Data: {isLive ? 'Google Sheet connected' : 'Demo mode – backend address not set (src/config/backend.ts)'}{isLive && API_URL ? '' : ''}</span>
        <span>Signed in as {user?.name} ({user?.role}, {user?.campus})</span>
        <div><button className={`${primaryBtn} mt-2`} onClick={logout}>Sign out</button></div>
      </div>
      {isLive && user?.role === 'principal' && (
        <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-2">
          <b className="font-label-lg text-label-lg">Users & campus admins</b>
          {msg && <p className="font-body-sm text-body-sm bg-surface rounded-lg p-2">{msg}</p>}
          {users.map((u) => (
            <div key={u.username} className="flex flex-wrap items-center gap-2 font-body-sm text-body-sm">
              <span className="flex-1 min-w-[160px]"><b>{u.username}</b> – {u.name} • {u.role} • {u.campus}{u.active === 'no' && ' • disabled'}{!u.hasPin && u.setupCode && ` • code ${u.setupCode}`}</span>
              <button className="text-primary font-semibold" onClick={() => save({ ...u, resetPin: true })}>Reset PIN</button>
              <button className="text-error font-semibold" onClick={() => save({ ...u, active: u.active === 'no' ? 'yes' : 'no' })}>{u.active === 'no' ? 'Enable' : 'Disable'}</button>
            </div>
          ))}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2">
            <input className={fieldClass} placeholder="user name" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
            <input className={fieldClass} placeholder="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <select className={fieldClass} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option value="admin">Campus admin</option><option value="principal">Principal</option></select>
            <select className={fieldClass} value={f.campus} onChange={(e) => setF({ ...f, campus: e.target.value })}>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <div><button className={primaryBtn} onClick={() => save(f)}>Add user</button></div>
        </div>
      )}
    </div>
  );
}
