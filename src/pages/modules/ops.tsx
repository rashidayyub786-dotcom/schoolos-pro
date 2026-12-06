import { useEffect, useMemo, useState } from 'react';
import CrudPage from '../../components/common/CrudPage';
import { fieldClass, ghostBtn, primaryBtn } from '../../components/ui/Modal';
import Modal from '../../components/ui/Modal';
import { RoutesPage } from './simple';
import { useStudents } from '../../hooks/useStudents';
import { useStaff } from '../../hooks/useAttendance';
import { money, num, useTable, type Row } from '../../hooks/useTable';
import { T } from '../../config/tables';
import { useAuth } from '../../context/AuthContext';
import { campuses, classOptions, sectionOptions } from '../../lib/students';
import { esc, letterhead, printHtml } from '../../lib/print';

const day = (d = 0) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
const useOwn = () => { const { user } = useAuth(); return user && user.role !== 'principal' && user.campus !== 'All' ? user.campus : ''; };
const tabBtn = (on: boolean) => `h-9 px-4 rounded-lg font-semibold ${on ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface'}`;

/* ---------- Timetable ---------- */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

export function TimetablePage() {
  const own = useOwn();
  const [campus, setCampus] = useState(own || campuses[0]);
  const [className, setClassName] = useState('Grade 1');
  const [section, setSection] = useState('A');
  const [cell, setCell] = useState<{ day: string; period: number } | null>(null);
  const [subject, setSubject] = useState('');
  const [teacher, setTeacher] = useState('');
  const [err, setErr] = useState('');
  const slots = useTable(T.timetable, { campus, className, section });
  const subjects = useTable(T.subjects);
  const { staff } = useStaff();
  const idOf = (d: string, p: number) => `${campus}|${className}|${section}|${d}|${p}`;
  const find = (d: string, p: number) => slots.rows.find((r) => r.slotId === idOf(d, p));
  const names = subjects.rows.filter((s) => s.className === className).map((s) => s.name);

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Timetable</h1>
      <div className="grid grid-cols-3 gap-2 max-w-xl">
        <select className={fieldClass} value={campus} disabled={!!own} onChange={(e) => setCampus(e.target.value)}>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={fieldClass} value={className} onChange={(e) => setClassName(e.target.value)}>{classOptions.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={fieldClass} value={section} onChange={(e) => setSection(e.target.value)}>{sectionOptions.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-center font-body-sm text-body-sm">
          <thead><tr><th className="p-2">Period</th>{DAYS.map((d) => <th key={d} className="p-2">{d}</th>)}</tr></thead>
          <tbody>
            {PERIODS.map((p) => (
              <tr key={p} className="border-t border-outline-variant/10">
                <td className="p-2 font-semibold">{p}</td>
                {DAYS.map((d) => {
                  const s = find(d, p);
                  return (
                    <td key={d} className="p-1">
                      <button className="w-full min-h-[44px] rounded-lg bg-surface hover:bg-surface-container p-1" onClick={() => { setCell({ day: d, period: p }); setSubject(s?.subject ?? ''); setTeacher(s?.teacher ?? ''); setErr(''); }}>
                        {s?.subject ? <><b>{s.subject}</b><div className="text-on-surface-variant">{s.teacher}</div></> : <span className="text-outline">+</span>}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cell && (
        <Modal title={`${cell.day} • Period ${cell.period}`} onClose={() => setCell(null)}>
          <input className={fieldClass} list="subj" placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          <datalist id="subj">{names.map((n) => <option key={n} value={n} />)}</datalist>
          <input className={fieldClass} list="tchr" placeholder="Teacher" value={teacher} onChange={(e) => setTeacher(e.target.value)} />
          <datalist id="tchr">{staff.map((s) => <option key={s.staffId} value={s.name} />)}</datalist>
          {err && <p className="font-body-sm text-body-sm text-error">{err}</p>}
          <div className="flex gap-2 justify-end">
            <button className={ghostBtn} onClick={() => setCell(null)}>Cancel</button>
            <button className={primaryBtn} onClick={() => slots.save([{ slotId: idOf(cell.day, cell.period), campus, className, section, day: cell.day, period: String(cell.period), subject, teacher }]).then(() => setCell(null)).catch((e: Error) => setErr(e.message))}>Save</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------- Payroll ---------- */
export function PayrollPage() {
  const own = useOwn();
  const { staff } = useStaff();
  const profiles = useTable(T.salaryProfiles);
  const slips = useTable(T.payslips);
  const [tab, setTab] = useState<'slips' | 'profiles'>('slips');
  const [month, setMonth] = useState(day().slice(0, 7));
  const [edit, setEdit] = useState<Record<string, Row>>({});
  const [msg, setMsg] = useState('');
  const active = staff.filter((s) => s.status === 'active' && (!own || s.campus === own));
  const prof = (id: string) => profiles.rows.find((p) => p.staffId === id);
  const list = slips.rows.filter((s) => s.month === month);
  const calc = (r: Row) => num(r.basic) + num(r.allowance) - num(r.deduction) - Math.round((num(r.basic) / 30) * num(r.absentDays));

  async function generate() {
    const have = new Set(list.map((s) => s.staffId));
    const rows = active.filter((s) => prof(s.staffId) && !have.has(s.staffId)).map((s) => {
      const p = prof(s.staffId) as Row;
      const r: Row = { slipId: `${s.staffId}:${month}`, staffId: s.staffId, name: s.name, campus: s.campus, month, basic: p.basic, allowance: p.allowance, deduction: p.deduction, absentDays: '0', absentDeduction: '0', net: '', status: 'unpaid', paidOn: '' };
      r.net = String(calc(r));
      return r;
    });
    if (!rows.length) return setMsg('No new payslips (set salaries in the Salary tab first, or already generated).');
    try { await slips.save(rows); setMsg(`${rows.length} payslips created`); } catch (e) { setMsg(e instanceof Error ? e.message : 'Failed'); }
  }

  const setAbsent = (r: Row, v: string) => {
    const next: Row = { ...r, absentDays: v };
    next.absentDeduction = String(Math.round((num(r.basic) / 30) * num(v)));
    next.net = String(calc(next));
    slips.save([{ slipId: r.slipId, absentDays: v, absentDeduction: next.absentDeduction, net: next.net }]).catch((e: Error) => setMsg(e.message));
  };

  const print = (r: Row) => printHtml('Payslip', `<div class="box">${letterhead('Salary Slip – ' + r.month)}<table>
    <tr><td>Name</td><td>${esc(r.name)} (${esc(r.staffId)})</td><td>Campus</td><td>${esc(r.campus)}</td></tr>
    <tr><td>Basic</td><td class="r">${r.basic}</td><td>Allowance</td><td class="r">${r.allowance}</td></tr>
    <tr><td>Deduction</td><td class="r">${r.deduction}</td><td>Absent (${r.absentDays} days)</td><td class="r">${r.absentDeduction}</td></tr>
    <tr><td colspan="3"><b>Net salary</b></td><td class="r"><b>Rs ${r.net}</b></td></tr></table></div>`);

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Payroll</h1>
      <div className="flex gap-2"><button className={tabBtn(tab === 'slips')} onClick={() => setTab('slips')}>Payslips</button><button className={tabBtn(tab === 'profiles')} onClick={() => setTab('profiles')}>Salary setup</button></div>
      {msg && <p className="font-body-sm text-body-sm bg-surface-container-lowest rounded-lg p-3 shadow-sm">{msg}</p>}
      {tab === 'profiles' && (
        <div className="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-outline-variant/10">
          {active.map((s) => {
            const p = edit[s.staffId] ?? prof(s.staffId) ?? { staffId: s.staffId, name: s.name, campus: s.campus, basic: '', allowance: '', deduction: '' };
            const set = (k: string, v: string) => setEdit((o) => ({ ...o, [s.staffId]: { ...p, [k]: v } }));
            return (
              <div key={s.staffId} className="flex flex-wrap items-center gap-2 px-space-md py-2">
                <div className="flex-1 min-w-[140px] font-label-lg text-label-lg">{s.name}<div className="font-body-sm text-body-sm text-on-surface-variant">{s.staffId}</div></div>
                {(['basic', 'allowance', 'deduction'] as const).map((k) => <input key={k} type="number" className={`${fieldClass} !w-28`} placeholder={k} value={p[k] ?? ''} onChange={(e) => set(k, e.target.value)} />)}
                <button className="text-primary font-semibold" onClick={() => profiles.save([{ ...p, staffId: s.staffId, name: s.name, campus: s.campus }]).then(() => setMsg(`Saved ${s.name}`)).catch((e: Error) => setMsg(e.message))}>Save</button>
              </div>
            );
          })}
          {!active.length && <p className="py-8 text-center font-body-sm text-body-sm text-on-surface-variant">Add staff first (Teachers & Staff).</p>}
        </div>
      )}
      {tab === 'slips' && (
        <>
          <div className="flex flex-wrap gap-2 items-center">
            <input className={`${fieldClass} !w-44`} type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
            <button className={primaryBtn} onClick={generate}>Generate payslips</button>
            <span className="font-body-sm text-body-sm">Total payable: <b>{money(list.reduce((a, r) => a + num(r.net), 0))}</b> • Paid: {money(list.filter((r) => r.status === 'paid').reduce((a, r) => a + num(r.net), 0))}</span>
          </div>
          <div className="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-outline-variant/10">
            {list.map((r) => (
              <div key={r.slipId} className="flex flex-wrap items-center gap-3 px-space-md py-2">
                <div className="flex-1 min-w-[140px] font-label-lg text-label-lg">{r.name}<div className="font-body-sm text-body-sm text-on-surface-variant">{r.campus}</div></div>
                <label className="font-body-sm text-body-sm">Absent days <input type="number" min={0} className={`${fieldClass} !w-20 inline-block`} defaultValue={r.absentDays} onBlur={(e) => e.target.value !== r.absentDays && setAbsent(r, e.target.value)} /></label>
                <b>{money(num(r.net))}</b>
                <button className="text-primary font-semibold" onClick={() => print(r)}>Print</button>
                {r.status !== 'paid' ? <button className="text-secondary font-semibold" onClick={() => slips.save([{ slipId: r.slipId, status: 'paid', paidOn: day() }])}>Mark paid</button> : <span className="text-secondary font-semibold">Paid</span>}
              </div>
            ))}
            {!list.length && <p className="py-8 text-center font-body-sm text-body-sm text-on-surface-variant">No payslips for this month yet.</p>}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- Library ---------- */
export function LibraryPage() {
  const [tab, setTab] = useState<'books' | 'loans'>('loans');
  const books = useTable(T.books);
  const loans = useTable(T.loans);
  const { students } = useStudents();
  const { staff } = useStaff();
  useEffect(() => { books.reload(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const [bq, setBq] = useState('');
  const [pq, setPq] = useState('');
  const [book, setBook] = useState('');
  const [who, setWho] = useState('');
  const [msg, setMsg] = useState('');
  const out = (id: string) => loans.rows.filter((l) => l.bookId === id && l.status === 'issued').length;
  const bookHits = bq ? books.rows.filter((b) => b.title.toLowerCase().includes(bq.toLowerCase())).slice(0, 6) : [];
  const people = [...students.map((s) => ({ id: s.studentId, name: s.name, campus: s.campus })), ...staff.map((s) => ({ id: s.staffId, name: s.name, campus: s.campus }))];
  const peopleHits = pq ? people.filter((p) => `${p.id} ${p.name}`.toLowerCase().includes(pq.toLowerCase())).slice(0, 6) : [];
  const chosenBook = books.rows.find((b) => b.bookId === book);
  const chosenWho = people.find((p) => p.id === who);

  async function issue() {
    if (!chosenBook || !chosenWho) return;
    if (out(chosenBook.bookId) >= num(chosenBook.copies)) return setMsg('No copy available');
    try {
      await loans.save([{ bookId: chosenBook.bookId, title: chosenBook.title, campus: chosenBook.campus, borrowerId: chosenWho.id, borrowerName: chosenWho.name, issueDate: day(), dueDate: day(14), returnDate: '', fine: '0', status: 'issued' }]);
      setMsg(`Issued “${chosenBook.title}” to ${chosenWho.name}, due ${day(14)}`);
      setBook(''); setBq(''); setWho(''); setPq('');
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Failed'); }
  }
  const giveBack = (l: Row) => {
    const late = Math.max(0, Math.floor((Date.now() - new Date(l.dueDate).getTime()) / 864e5));
    return loans.save([{ loanId: l.loanId, status: 'returned', returnDate: day(), fine: String(late * 5) }]).then(() => setMsg(late ? `Returned. Late fine Rs ${late * 5}` : 'Returned'));
  };

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Library</h1>
      <div className="flex gap-2"><button className={tabBtn(tab === 'loans')} onClick={() => setTab('loans')}>Issue / Return</button><button className={tabBtn(tab === 'books')} onClick={() => setTab('books')}>Books</button></div>
      {tab === 'books' && (
        <CrudPage title="Books" def={T.books} addLabel="Add book" filters={['campus']}
          fields={[{ key: 'campus', label: 'Campus', type: 'campus' }, { key: 'title', label: 'Title', required: true }, { key: 'author', label: 'Author' }, { key: 'category', label: 'Category' }, { key: 'copies', label: 'Copies', type: 'number', def: '1' }, { key: 'shelf', label: 'Shelf' }]} />
      )}
      {tab === 'loans' && (
        <>
          {msg && <p className="font-body-sm text-body-sm bg-surface-container-lowest rounded-lg p-3 shadow-sm">{msg}</p>}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-2 max-w-xl">
            <input className={fieldClass} placeholder="Search book title…" value={chosenBook ? chosenBook.title : bq} onChange={(e) => { setBq(e.target.value); setBook(''); }} />
            {!chosenBook && bookHits.map((b) => <button key={b.bookId} className="text-left p-2 rounded-lg bg-surface" onClick={() => setBook(b.bookId)}>{b.title} • {b.author} • available {num(b.copies) - out(b.bookId)}</button>)}
            <input className={fieldClass} placeholder="Borrower name or GR / ST number…" value={chosenWho ? `${chosenWho.name} (${chosenWho.id})` : pq} onChange={(e) => { setPq(e.target.value); setWho(''); }} />
            {!chosenWho && peopleHits.map((p) => <button key={p.id} className="text-left p-2 rounded-lg bg-surface" onClick={() => setWho(p.id)}>{p.name} • {p.id} • {p.campus}</button>)}
            <button className={primaryBtn} disabled={!chosenBook || !chosenWho} onClick={issue}>Issue book (14 days)</button>
          </div>
          <div className="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-outline-variant/10">
            {loans.rows.filter((l) => l.status === 'issued').map((l) => {
              const late = l.dueDate < day();
              return (
                <div key={l.loanId} className="flex flex-wrap items-center gap-3 px-space-md py-2">
                  <div className="flex-1 min-w-[160px] font-label-lg text-label-lg">{l.title}<div className="font-body-sm text-body-sm text-on-surface-variant">{l.borrowerName} • due {l.dueDate}{late && <b className="text-error"> • OVERDUE</b>}</div></div>
                  <button className="text-primary font-semibold" onClick={() => giveBack(l).catch((e: Error) => setMsg(e.message))}>Return</button>
                </div>
              );
            })}
            {!loans.rows.some((l) => l.status === 'issued') && <p className="py-8 text-center font-body-sm text-body-sm text-on-surface-variant">No books out right now.</p>}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- Transport ---------- */
export function TransportPage() {
  const [tab, setTab] = useState<'routes' | 'assign'>('routes');
  const routes = useTable(T.routes);
  const assigns = useTable(T.transportAssign);
  const { students } = useStudents();
  useEffect(() => { routes.reload(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const [route, setRoute] = useState('');
  const [q, setQ] = useState('');
  const [stop, setStop] = useState('');
  const [msg, setMsg] = useState('');
  const hits = q ? students.filter((s) => s.status === 'active' && `${s.name} ${s.studentId}`.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];
  const r = routes.rows.find((x) => x.routeId === route);
  const assign = async (s: { studentId: string; name: string; campus: string }) => {
    if (!r) return setMsg('Choose a route first');
    try {
      await assigns.save([{ assignId: s.studentId, studentId: s.studentId, studentName: s.name, campus: s.campus, routeId: r.routeId, routeName: r.name, stop }]);
      setMsg(`${s.name} added to ${r.name}`); setQ('');
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Failed'); }
  };
  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Transport</h1>
      <div className="flex gap-2"><button className={tabBtn(tab === 'routes')} onClick={() => setTab('routes')}>Routes & vehicles</button><button className={tabBtn(tab === 'assign')} onClick={() => setTab('assign')}>Students on routes</button></div>
      {tab === 'routes' && <RoutesPage />}
      {tab === 'assign' && (
        <>
          {msg && <p className="font-body-sm text-body-sm bg-surface-container-lowest rounded-lg p-3 shadow-sm">{msg}</p>}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-2 max-w-xl">
            <select className={fieldClass} value={route} onChange={(e) => setRoute(e.target.value)}><option value="">Select route</option>{routes.rows.map((x) => <option key={x.routeId} value={x.routeId}>{x.name} ({x.campus}) – Rs {x.fee}</option>)}</select>
            <input className={fieldClass} placeholder="Stop name (optional)" value={stop} onChange={(e) => setStop(e.target.value)} />
            <input className={fieldClass} placeholder="Search student to add…" value={q} onChange={(e) => setQ(e.target.value)} />
            {hits.map((s) => <button key={s.studentId} className="text-left p-2 rounded-lg bg-surface" onClick={() => assign(s)}>{s.name} • {s.studentId} • {s.className} {s.section}</button>)}
            <p className="font-body-sm text-body-sm text-on-surface-variant">The route fee is added to this student's fee voucher automatically.</p>
          </div>
          <div className="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-outline-variant/10">
            {assigns.rows.map((a) => (
              <div key={a.assignId} className="flex items-center gap-3 px-space-md py-2">
                <div className="flex-1 font-label-lg text-label-lg">{a.studentName}<div className="font-body-sm text-body-sm text-on-surface-variant">{a.routeName} {a.stop && `• ${a.stop}`}</div></div>
                <button className="text-error font-semibold" onClick={() => assigns.remove([a.assignId])}>Remove</button>
              </div>
            ))}
            {!assigns.rows.length && <p className="py-8 text-center font-body-sm text-body-sm text-on-surface-variant">No students assigned.</p>}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- School store ---------- */
export function StorePage() {
  const tx = useTable(T.storeTx);
  const [tab, setTab] = useState<'stock' | 'log'>('stock');
  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <div className="flex gap-2"><button className={tabBtn(tab === 'stock')} onClick={() => setTab('stock')}>Stock</button><button className={tabBtn(tab === 'log')} onClick={() => setTab('log')}>Movements</button></div>
      {tab === 'stock' && (
        <CrudPage title="School Store" subtitle="Uniforms, books, stationery" def={T.inventory} addLabel="Add item" filters={['campus']}
          fields={[{ key: 'campus', label: 'Campus', type: 'campus' }, { key: 'name', label: 'Item', required: true }, { key: 'category', label: 'Category' }, { key: 'qty', label: 'In stock', type: 'number', def: '0' }, { key: 'unit', label: 'Unit', def: 'pcs' }, { key: 'price', label: 'Price (Rs)', type: 'number' }, { key: 'minQty', label: 'Low-stock alert at', type: 'number', def: '5' }]}
          actions={(r, { save }) => (
            <>
              {num(r.qty) <= num(r.minQty) && <b className="text-error mr-3">LOW</b>}
              {(['in', 'out'] as const).map((t) => (
                <button key={t} className={`font-semibold font-body-sm text-body-sm mr-3 ${t === 'in' ? 'text-secondary' : 'text-tertiary'}`} onClick={async () => {
                  const n = Number(window.prompt(t === 'in' ? 'Quantity received?' : 'Quantity sold / issued?'));
                  if (!n || n < 0) return;
                  if (t === 'out' && n > num(r.qty)) return window.alert('Not enough stock');
                  const party = t === 'out' ? window.prompt('Given to (name)?') ?? '' : '';
                  await save([{ itemId: r.itemId, qty: String(num(r.qty) + (t === 'in' ? n : -n)) }]);
                  await tx.save([{ itemId: r.itemId, name: r.name, campus: r.campus, type: t, qty: String(n), date: day(), party, note: '' }]);
                }}>Stock {t}</button>
              ))}
            </>
          )} />
      )}
      {tab === 'log' && (
        <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm min-w-[480px]">
            <thead><tr className="text-on-surface-variant border-b border-outline-variant/20">{['Date', 'Item', 'Type', 'Qty', 'Party'].map((h) => <th key={h} className="py-2 px-space-md">{h}</th>)}</tr></thead>
            <tbody>{[...tx.rows].reverse().map((r) => <tr key={r.txId} className="border-b border-outline-variant/10"><td className="py-2 px-space-md">{r.date}</td><td className="py-2 px-space-md">{r.name}</td><td className="py-2 px-space-md">{r.type}</td><td className="py-2 px-space-md">{r.qty}</td><td className="py-2 px-space-md">{r.party}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------- Paper composer ---------- */
export function PaperComposerPage() {
  const bank = useTable(T.qbank);
  const [className, setClassName] = useState('Grade 5');
  const [subject, setSubject] = useState('');
  const [exam, setExam] = useState('Examination 2026–27');
  const [time, setTime] = useState('2 hours');
  const [pick, setPick] = useState<string[]>([]);
  const subjects = useMemo(() => [...new Set(bank.rows.filter((q) => q.className === className).map((q) => q.subject))], [bank.rows, className]);
  const list = bank.rows.filter((q) => q.className === className && (!subject || q.subject === subject));
  const chosen = list.filter((q) => pick.includes(q.qid));
  const total = chosen.reduce((a, q) => a + num(q.marks), 0);

  const print = () => {
    const types = [...new Set(chosen.map((q) => q.type))];
    printHtml('Question paper', `${letterhead(exam)}<table style="border:0"><tr><td style="border:0">Class: <b>${esc(className)}</b></td><td style="border:0">Subject: <b>${esc(subject || 'All')}</b></td><td style="border:0">Time: <b>${esc(time)}</b></td><td style="border:0" class="r">Marks: <b>${total}</b></td></tr></table><hr>
      ${types.map((t, i) => `<h3>Q${i + 1}. ${esc(t)}</h3><ol start="1" style="padding-left:20px">${chosen.filter((q) => q.type === t).map((q) => `<li style="margin:6px 0">${esc(q.question)} <i>[${esc(q.marks)}]</i></li>`).join('')}</ol>`).join('')}`);
  };

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Paper Composer</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <select className={fieldClass} value={className} onChange={(e) => { setClassName(e.target.value); setPick([]); }}>{classOptions.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={fieldClass} value={subject} onChange={(e) => setSubject(e.target.value)}><option value="">All subjects</option>{subjects.map((s) => <option key={s}>{s}</option>)}</select>
        <input className={fieldClass} value={exam} onChange={(e) => setExam(e.target.value)} placeholder="Exam title" />
        <input className={fieldClass} value={time} onChange={(e) => setTime(e.target.value)} placeholder="Time allowed" />
      </div>
      <div className="flex items-center gap-3"><button className={primaryBtn} disabled={!chosen.length} onClick={print}>Print paper ({chosen.length} questions, {total} marks)</button><button className={ghostBtn} onClick={() => setPick(list.map((q) => q.qid))}>Select all</button></div>
      <div className="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-outline-variant/10">
        {list.map((q) => (
          <label key={q.qid} className="flex items-start gap-3 px-space-md py-2 cursor-pointer">
            <input type="checkbox" className="mt-1" checked={pick.includes(q.qid)} onChange={() => setPick((p) => (p.includes(q.qid) ? p.filter((x) => x !== q.qid) : [...p, q.qid]))} />
            <span className="font-body-sm text-body-sm"><b>[{q.type} • {q.marks}]</b> {q.question}<span className="text-on-surface-variant"> — {q.subject} {q.chapter}</span></span>
          </label>
        ))}
        {!list.length && <p className="py-8 text-center font-body-sm text-body-sm text-on-surface-variant">No questions for this class. Add some in Question Bank.</p>}
      </div>
    </div>
  );
}
