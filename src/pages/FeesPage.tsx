import { useEffect, useMemo, useState } from 'react';
import CrudPage from '../components/common/CrudPage';
import { fieldClass, ghostBtn, primaryBtn } from '../components/ui/Modal';
import { useStudents } from '../hooks/useStudents';
import { money, num, useTable, type Row } from '../hooks/useTable';
import { T } from '../config/tables';
import { campuses, classOptions } from '../lib/students';
import { esc, letterhead, printHtml, waLink } from '../lib/print';
import { useAuth } from '../context/AuthContext';
import { isLive } from '../lib/api';

type Tab = 'collect' | 'vouchers' | 'defaulters' | 'structure' | 'concessions';
const tabs: [Tab, string][] = [['collect', 'Collect fee'], ['vouchers', 'Vouchers'], ['defaulters', 'Defaulters'], ['structure', 'Fee structure'], ['concessions', 'Concessions']];
const thisMonth = () => new Date().toISOString().slice(0, 7);
const todayStr = () => new Date().toISOString().slice(0, 10);
const balance = (v: Row) => num(v.total) - num(v.paid);
const isOpen = (v: Row) => v.status !== 'carried' && v.status !== 'paid' && balance(v) > 0;

export default function FeesPage() {
  const { user } = useAuth();
  const own = user && user.role !== 'principal' && user.campus !== 'All' ? user.campus : '';
  const [tab, setTab] = useState<Tab>('collect');
  const { students } = useStudents();
  const vouchers = useTable(T.vouchers);
  const payments = useTable(T.payments);
  const structure = useTable(T.feeStructure);
  const concessions = useTable(T.concessions);
  const assigns = useTable(T.transportAssign);
  const routes = useTable(T.routes);

  useEffect(() => { structure.reload(); concessions.reload(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const [month, setMonth] = useState(thisMonth());
  const [campus, setCampus] = useState(own);
  const [className, setClassName] = useState('');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Cash');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const open = vouchers.rows.filter(isOpen);
  const today = todayStr();
  const stat = {
    today: payments.rows.filter((p) => p.date === today).reduce((s, p) => s + num(p.amount), 0),
    month: payments.rows.filter((p) => p.date.slice(0, 7) === thisMonth()).reduce((s, p) => s + num(p.amount), 0),
    due: open.reduce((s, v) => s + balance(v), 0),
  };

  async function generate() {
    setBusy(true);
    setMsg('');
    try {
      const have = new Set(vouchers.rows.filter((v) => v.month === month).map((v) => v.studentId));
      const list = students.filter((s) => s.status === 'active' && (!campus || s.campus === campus) && (!className || s.className === className) && !have.has(s.studentId));
      const out: Partial<Row>[] = [];
      const carried: Partial<Row>[] = [];
      for (const s of list) {
        const fee = structure.rows.filter((f) => (f.campus === 'All' || f.campus === s.campus) && (f.className === 'All' || f.className === s.className)).reduce((a, f) => a + num(f.amount), 0);
        const route = assigns.rows.find((a) => a.studentId === s.studentId);
        const transport = route ? num(routes.rows.find((r) => r.routeId === route.routeId)?.fee) : 0;
        const conc = concessions.rows.filter((c) => c.studentId === s.studentId).reduce((a, c) => a + (c.type === 'percent' ? (fee * num(c.value)) / 100 : num(c.value)), 0);
        const older = vouchers.rows.filter((v) => v.studentId === s.studentId && v.month < month && isOpen(v));
        const arrears = older.reduce((a, v) => a + balance(v), 0);
        older.forEach((v) => carried.push({ voucherId: v.voucherId, status: 'carried' }));
        const total = fee + transport + arrears - conc;
        out.push({ studentId: s.studentId, studentName: s.name, fatherName: s.fatherName, className: s.className, section: s.section, campus: s.campus, month, fee: String(fee), transport: String(transport), arrears: String(arrears), concession: String(Math.round(conc)), fine: '0', total: String(Math.round(total)), paid: '0', status: 'unpaid', dueDate: `${month}-10` });
      }
      if (!out.length) setMsg('No new vouchers needed (all students already have this month, or no students match).');
      else {
        await vouchers.save(out);
        if (carried.length) await vouchers.save(carried);
        setMsg(`${out.length} vouchers created for ${month}`);
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Could not generate');
    } finally {
      setBusy(false);
    }
  }

  const printVouchers = () => {
    const list = vouchers.rows.filter((v) => v.month === month && (!campus || v.campus === campus) && (!className || v.className === className));
    if (!list.length) return setMsg('No vouchers for this selection');
    printHtml('Fee vouchers', list.map((v) => `<div class="box">${letterhead('Fee Voucher – ' + v.month)}
      <table><tr><td>Student</td><td><b>${esc(v.studentName)}</b> (${esc(v.studentId)})</td><td>Class</td><td>${esc(v.className)} ${esc(v.section)}</td></tr>
      <tr><td>Father</td><td>${esc(v.fatherName)}</td><td>Campus</td><td>${esc(v.campus)}</td></tr>
      <tr><td>Monthly fee</td><td class="r">${v.fee}</td><td>Transport</td><td class="r">${v.transport}</td></tr>
      <tr><td>Arrears</td><td class="r">${v.arrears}</td><td>Concession</td><td class="r">-${v.concession}</td></tr>
      <tr><td colspan="3"><b>Payable (due ${esc(v.dueDate)})</b></td><td class="r"><b>${v.total}</b></td></tr></table></div>`).join(''));
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return open.filter((v) => v.studentName.toLowerCase().includes(q) || v.studentId.toLowerCase().includes(q) || v.fatherName.toLowerCase().includes(q)).slice(0, 8);
  }, [query, open]);
  const chosen = vouchers.rows.find((v) => v.voucherId === picked);

  async function receive() {
    if (!chosen) return;
    const pay = num(amount) || balance(chosen);
    if (pay <= 0 || pay > balance(chosen)) return setMsg('Amount must be between 1 and the balance');
    setBusy(true);
    try {
      const [p] = await payments.save([{ voucherId: chosen.voucherId, studentId: chosen.studentId, studentName: chosen.studentName, campus: chosen.campus, amount: String(pay), date: todayStr(), method, note: '' }]);
      const paid = num(chosen.paid) + pay;
      await vouchers.save([{ voucherId: chosen.voucherId, paid: String(paid), status: paid >= num(chosen.total) ? 'paid' : 'partial' }]);
      printHtml('Receipt', `<div class="box">${letterhead('Fee Receipt')}<table>
        <tr><td>Receipt no.</td><td>${esc(p.paymentId)}</td><td>Date</td><td>${esc(p.date)}</td></tr>
        <tr><td>Student</td><td>${esc(chosen.studentName)} (${esc(chosen.studentId)})</td><td>Class</td><td>${esc(chosen.className)} ${esc(chosen.section)}</td></tr>
        <tr><td>For month</td><td>${esc(chosen.month)}</td><td>Method</td><td>${esc(method)}</td></tr>
        <tr><td colspan="3"><b>Amount received</b></td><td class="r"><b>Rs ${pay}</b></td></tr>
        <tr><td colspan="3">Balance remaining</td><td class="r">Rs ${num(chosen.total) - paid}</td></tr></table></div>`);
      setMsg(`Received ${money(pay)} from ${chosen.studentName}`);
      setPicked(''); setQuery(''); setAmount('');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setBusy(false);
    }
  }

  const phoneOf = (id: string) => students.find((s) => s.studentId === id)?.phone ?? '';
  const defaulters = useMemo(() => {
    const map = new Map<string, { v: Row; due: number; months: number }>();
    open.filter((v) => !campus || v.campus === campus).forEach((v) => {
      const cur = map.get(v.studentId);
      map.set(v.studentId, { v, due: (cur?.due ?? 0) + balance(v), months: (cur?.months ?? 0) + 1 });
    });
    return [...map.values()].sort((a, b) => b.due - a.due);
  }, [open, campus]);

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <div>
        <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Fees & Finance</h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Today {money(stat.today)} • This month {money(stat.month)} • Outstanding {money(stat.due)}{!isLive && ' • Demo mode'}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {tabs.map(([k, label]) => (
          <button key={k} onClick={() => { setTab(k); setMsg(''); }} className={`h-9 px-4 rounded-lg font-semibold ${tab === k ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface'}`}>{label}</button>
        ))}
      </div>
      {msg && <p className="font-body-sm text-body-sm bg-surface-container-lowest rounded-lg p-3 shadow-sm">{msg}</p>}

      {tab === 'collect' && (
        <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-sm max-w-xl">
          <input className={fieldClass} placeholder="Search student name, father or GR…" value={query} onChange={(e) => { setQuery(e.target.value); setPicked(''); }} />
          {!chosen && matches.map((v) => (
            <button key={v.voucherId} className="text-left p-2 rounded-lg bg-surface hover:bg-surface-container" onClick={() => { setPicked(v.voucherId); setAmount(String(balance(v))); }}>
              <b>{v.studentName}</b> • {v.studentId} • {v.className} {v.section} • {v.month} • due {money(balance(v))}
            </button>
          ))}
          {query && !matches.length && !chosen && <p className="font-body-sm text-body-sm text-on-surface-variant">No open voucher found. Generate vouchers first (Vouchers tab).</p>}
          {chosen && (
            <>
              <p className="font-body-md text-body-md"><b>{chosen.studentName}</b> • {chosen.month} • Total {money(num(chosen.total))} • Paid {money(num(chosen.paid))} • <b>Balance {money(balance(chosen))}</b></p>
              <input className={fieldClass} type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <select className={fieldClass} value={method} onChange={(e) => setMethod(e.target.value)}>{['Cash', 'Bank', 'JazzCash', 'EasyPaisa', 'Cheque'].map((m) => <option key={m}>{m}</option>)}</select>
              <button className={primaryBtn} disabled={busy} onClick={receive}>{busy ? 'Saving…' : 'Receive & print receipt'}</button>
            </>
          )}
        </div>
      )}

      {tab === 'vouchers' && (
        <div className="flex flex-col gap-space-sm">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            <input className={fieldClass} type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
            <select className={fieldClass} value={campus} disabled={!!own} onChange={(e) => setCampus(e.target.value)}><option value="">All campuses</option>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
            <select className={fieldClass} value={className} onChange={(e) => setClassName(e.target.value)}><option value="">All classes</option>{classOptions.map((c) => <option key={c}>{c}</option>)}</select>
            <button className={primaryBtn} disabled={busy} onClick={generate}>{busy ? 'Working…' : 'Generate vouchers'}</button>
            <button className={ghostBtn} onClick={printVouchers}>Print vouchers</button>
          </div>
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-x-auto">
            <table className="w-full text-left min-w-[640px] font-body-sm text-body-sm">
              <thead><tr className="text-on-surface-variant border-b border-outline-variant/20">{['Student', 'Class', 'Month', 'Total', 'Paid', 'Status'].map((h) => <th key={h} className="py-2 px-space-md font-semibold">{h}</th>)}</tr></thead>
              <tbody>
                {vouchers.rows.filter((v) => v.month === month && (!campus || v.campus === campus) && (!className || v.className === className)).map((v) => (
                  <tr key={v.voucherId} className="border-b border-outline-variant/10">
                    <td className="py-2 px-space-md">{v.studentName}<div className="text-on-surface-variant">{v.studentId}</div></td>
                    <td className="py-2 px-space-md">{v.className} {v.section}</td><td className="py-2 px-space-md">{v.month}</td>
                    <td className="py-2 px-space-md">{money(num(v.total))}</td><td className="py-2 px-space-md">{money(num(v.paid))}</td><td className="py-2 px-space-md">{v.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'defaulters' && (
        <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-left min-w-[560px] font-body-sm text-body-sm">
            <thead><tr className="text-on-surface-variant border-b border-outline-variant/20">{['Student', 'Class', 'Campus', 'Due', ''].map((h) => <th key={h} className="py-2 px-space-md font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {defaulters.map(({ v, due }) => (
                <tr key={v.studentId} className="border-b border-outline-variant/10">
                  <td className="py-2 px-space-md">{v.studentName}<div className="text-on-surface-variant">{v.fatherName}</div></td>
                  <td className="py-2 px-space-md">{v.className} {v.section}</td><td className="py-2 px-space-md">{v.campus}</td>
                  <td className="py-2 px-space-md font-semibold">{money(due)}</td>
                  <td className="py-2 px-space-md"><a className="text-secondary font-semibold" target="_blank" rel="noreferrer" href={waLink(phoneOf(v.studentId), `Assalam o Alaikum. ${v.studentName}'s school fee of Rs ${due} is pending. Kindly pay at the earliest. – ${'Al-Tarbiyyah School System'}`)}>WhatsApp reminder</a></td>
                </tr>
              ))}
              {!defaulters.length && <tr><td colSpan={5} className="py-8 text-center text-on-surface-variant">No pending dues 🎉</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'structure' && (
        <CrudPage title="Fee structure" subtitle="Heads added to every voucher (use 'All' for every campus / class)" def={T.feeStructure} addLabel="Add fee head" filters={['campus']}
          fields={[{ key: 'campus', label: 'Campus', type: 'select', options: ['All', ...campuses] }, { key: 'className', label: 'Class', type: 'select', options: ['All', ...classOptions] }, { key: 'head', label: 'Fee head (Tuition…)', required: true }, { key: 'amount', label: 'Amount (Rs)', type: 'number', required: true }]} />
      )}
      {tab === 'concessions' && (
        <CrudPage title="Concessions" subtitle="Discount per student (amount or percent)" def={T.concessions} addLabel="Add concession" filters={['campus']}
          fields={[{ key: 'campus', label: 'Campus', type: 'campus' }, { key: 'studentId', label: 'Student GR (GR-0001)', required: true }, { key: 'studentName', label: 'Student name' }, { key: 'type', label: 'Type', type: 'select', options: ['amount', 'percent'] }, { key: 'value', label: 'Value', type: 'number', required: true }, { key: 'reason', label: 'Reason' }]} />
      )}
    </div>
  );
}
