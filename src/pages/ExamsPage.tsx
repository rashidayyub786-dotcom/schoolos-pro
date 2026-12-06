import { useEffect, useMemo, useState } from 'react';
import CrudPage from '../components/common/CrudPage';
import { fieldClass, ghostBtn, primaryBtn } from '../components/ui/Modal';
import { useStudents } from '../hooks/useStudents';
import { num, useTable, type Row } from '../hooks/useTable';
import { T } from '../config/tables';
import { campuses, classOptions, sectionOptions } from '../lib/students';
import { esc, letterhead, printHtml } from '../lib/print';
import { useAuth } from '../context/AuthContext';

export const gradeOf = (pct: number) =>
  pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : pct >= 40 ? 'E' : 'F';

function useOwn() {
  const { user } = useAuth();
  return user && user.role !== 'principal' && user.campus !== 'All' ? user.campus : '';
}

export function ExamsPage() {
  const own = useOwn();
  const { students } = useStudents();
  const exams = useTable(T.exams);
  const subjects = useTable(T.subjects);
  const [tab, setTab] = useState<'exams' | 'marks'>('exams');
  const [examId, setExamId] = useState('');
  const [campus, setCampus] = useState(own || campuses[0]);
  const [className, setClassName] = useState('Grade 1');
  const [section, setSection] = useState('A');
  const [subject, setSubject] = useState('');
  const [entry, setEntry] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const marks = useTable(T.marks, examId ? { examId } : { examId: '-' });
  useEffect(() => { exams.reload(); subjects.reload(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const exam = exams.rows.find((e) => e.examId === examId);
  const subjectList = subjects.rows.filter((s) => s.className === className);
  const subj = subjectList.find((s) => s.name === subject);
  const total = num(subj?.totalMarks) || num(exam?.totalMarks) || 100;
  const roster = useMemo(
    () => students.filter((s) => s.status === 'active' && s.campus === campus && s.className === className && s.section === section),
    [students, campus, className, section],
  );
  const existing = (id: string) => marks.rows.find((m) => m.studentId === id && m.subject === subject)?.obtained ?? '';

  async function saveMarks() {
    if (!exam || !subject) return setMsg('Choose exam and subject first');
    const rows: Partial<Row>[] = [];
    for (const s of roster) {
      const v = entry[s.studentId];
      if (v === undefined || v === '') continue;
      if (num(v) > total || num(v) < 0) return setMsg(`${s.name}: marks must be between 0 and ${total}`);
      rows.push({ markId: `${examId}:${s.studentId}:${subject}`, examId, studentId: s.studentId, studentName: s.name, className, section, campus, subject, obtained: v, total: String(total) });
    }
    if (!rows.length) return setMsg('No marks typed');
    try {
      await marks.save(rows);
      setEntry({});
      setMsg(`${rows.length} marks saved`);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Could not save');
    }
  }

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <div className="flex gap-2">
        {([['exams', 'Exams'], ['marks', 'Marks entry']] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`h-9 px-4 rounded-lg font-semibold ${tab === k ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface'}`}>{l}</button>
        ))}
      </div>
      {tab === 'exams' && (
        <CrudPage title="Examinations" def={T.exams} addLabel="New exam" noDelete
          fields={[{ key: 'name', label: 'Exam name (e.g. 1st Term)', required: true }, { key: 'term', label: 'Term', type: 'select', options: ['Term 1', 'Term 2', 'Term 3', 'Monthly test'] }, { key: 'startDate', label: 'Start date', type: 'date' }, { key: 'totalMarks', label: 'Default total marks per subject', type: 'number', def: '100' }]} />
      )}
      {tab === 'marks' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            <select className={fieldClass} value={examId} onChange={(e) => setExamId(e.target.value)}><option value="">Select exam</option>{exams.rows.map((e) => <option key={e.examId} value={e.examId}>{e.name}</option>)}</select>
            <select className={fieldClass} value={campus} disabled={!!own} onChange={(e) => setCampus(e.target.value)}>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
            <select className={fieldClass} value={className} onChange={(e) => { setClassName(e.target.value); setSubject(''); }}>{classOptions.map((c) => <option key={c}>{c}</option>)}</select>
            <select className={fieldClass} value={section} onChange={(e) => setSection(e.target.value)}>{sectionOptions.map((c) => <option key={c}>{c}</option>)}</select>
            {subjectList.length ? (
              <select className={fieldClass} value={subject} onChange={(e) => { setSubject(e.target.value); setEntry({}); }}><option value="">Select subject</option>{subjectList.map((s) => <option key={s.subjectId}>{s.name}</option>)}</select>
            ) : (
              <input className={fieldClass} placeholder="Subject (add in Subjects module)" value={subject} onChange={(e) => { setSubject(e.target.value); setEntry({}); }} />
            )}
          </div>
          {msg && <p className="font-body-sm text-body-sm bg-surface-container-lowest rounded-lg p-3 shadow-sm">{msg}</p>}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-outline-variant/10">
            {roster.map((s) => (
              <div key={s.studentId} className="flex items-center gap-3 px-space-md py-2">
                <div className="flex-1"><div className="font-label-lg text-label-lg">{s.name}</div><div className="font-body-sm text-body-sm text-on-surface-variant">{s.studentId}</div></div>
                <input type="number" min={0} max={total} className={`${fieldClass} !w-24`} placeholder={`/${total}`} value={entry[s.studentId] ?? existing(s.studentId)} onChange={(e) => setEntry((o) => ({ ...o, [s.studentId]: e.target.value }))} />
              </div>
            ))}
            {!roster.length && <p className="py-8 text-center font-body-sm text-body-sm text-on-surface-variant">No students in this class.</p>}
          </div>
          <div className="flex justify-end"><button className={primaryBtn} onClick={saveMarks}>Save marks</button></div>
        </>
      )}
    </div>
  );
}

export function ResultsPage() {
  const own = useOwn();
  const exams = useTable(T.exams);
  const [examId, setExamId] = useState('');
  const [campus, setCampus] = useState(own || campuses[0]);
  const [className, setClassName] = useState('Grade 1');
  const [section, setSection] = useState('A');
  const marks = useTable(T.marks, examId ? { examId } : { examId: '-' });
  const exam = exams.rows.find((e) => e.examId === examId);

  const { subjectNames, results } = useMemo(() => {
    const m = marks.rows.filter((r) => r.campus === campus && r.className === className && r.section === section);
    const names = [...new Set(m.map((r) => r.subject))].sort();
    const byStudent = new Map<string, Row[]>();
    m.forEach((r) => byStudent.set(r.studentId, [...(byStudent.get(r.studentId) ?? []), r]));
    const list = [...byStudent.entries()].map(([id, rows]) => {
      const got = rows.reduce((a, r) => a + num(r.obtained), 0);
      const tot = rows.reduce((a, r) => a + num(r.total), 0);
      const pct = tot ? (got / tot) * 100 : 0;
      return { id, name: rows[0].studentName, rows, got, tot, pct, grade: gradeOf(pct), failed: rows.some((r) => num(r.total) && (num(r.obtained) / num(r.total)) * 100 < 33) };
    }).sort((a, b) => b.pct - a.pct);
    return { subjectNames: names, results: list.map((r, i) => ({ ...r, pos: i + 1 })) };
  }, [marks.rows, campus, className, section]);

  const printCards = (only?: string) => {
    const list = results.filter((r) => !only || r.id === only);
    if (!list.length) return;
    printHtml('Report cards', list.map((r) => `<div class="box" style="page-break-after:always">${letterhead('Report Card – ' + (exam?.name ?? ''))}
      <p><b>${esc(r.name)}</b> (${esc(r.id)}) • ${esc(className)} ${esc(section)} • ${esc(campus)}</p>
      <table><tr><th>Subject</th><th class="r">Total</th><th class="r">Obtained</th></tr>
      ${r.rows.map((x) => `<tr><td>${esc(x.subject)}</td><td class="r">${esc(x.total)}</td><td class="r">${esc(x.obtained)}</td></tr>`).join('')}
      <tr><td><b>Grand total</b></td><td class="r"><b>${r.tot}</b></td><td class="r"><b>${r.got}</b></td></tr></table>
      <p>Percentage: <b>${r.pct.toFixed(1)}%</b> • Grade: <b>${r.grade}</b> • Position: <b>${r.pos}</b> of ${results.length} • Result: <b>${r.failed ? 'Needs improvement' : 'Pass'}</b></p>
      <br><br><table style="border:0"><tr><td style="border:0">Class teacher</td><td style="border:0">Parent</td><td style="border:0">Principal</td></tr></table></div>`).join(''));
  };

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Results & Report Cards</h1>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
        <select className={fieldClass} value={examId} onChange={(e) => setExamId(e.target.value)}><option value="">Select exam</option>{exams.rows.map((e) => <option key={e.examId} value={e.examId}>{e.name}</option>)}</select>
        <select className={fieldClass} value={campus} disabled={!!own} onChange={(e) => setCampus(e.target.value)}>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={fieldClass} value={className} onChange={(e) => setClassName(e.target.value)}>{classOptions.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={fieldClass} value={section} onChange={(e) => setSection(e.target.value)}>{sectionOptions.map((c) => <option key={c}>{c}</option>)}</select>
        <button className={ghostBtn} disabled={!results.length} onClick={() => printCards()}>Print all report cards</button>
      </div>
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left font-body-sm text-body-sm min-w-[560px]">
          <thead><tr className="text-on-surface-variant border-b border-outline-variant/20">
            <th className="py-2 px-space-md">Pos</th><th className="py-2 px-space-md">Student</th>
            {subjectNames.map((s) => <th key={s} className="py-2 px-space-md">{s}</th>)}
            <th className="py-2 px-space-md">Total</th><th className="py-2 px-space-md">%</th><th className="py-2 px-space-md">Grade</th><th />
          </tr></thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.id} className="border-b border-outline-variant/10">
                <td className="py-2 px-space-md">{r.pos}</td><td className="py-2 px-space-md">{r.name}<div className="text-on-surface-variant">{r.id}</div></td>
                {subjectNames.map((s) => <td key={s} className="py-2 px-space-md">{r.rows.find((x) => x.subject === s)?.obtained ?? '–'}</td>)}
                <td className="py-2 px-space-md">{r.got}/{r.tot}</td><td className="py-2 px-space-md">{r.pct.toFixed(1)}</td>
                <td className="py-2 px-space-md font-semibold" style={{ color: r.failed ? '#dc2626' : undefined }}>{r.grade}</td>
                <td className="py-2 px-space-md"><button className="text-primary font-semibold" onClick={() => printCards(r.id)}>Report card</button></td>
              </tr>
            ))}
            {!results.length && <tr><td colSpan={subjectNames.length + 6} className="py-8 text-center text-on-surface-variant">Select an exam. Enter marks first in Examinations › Marks entry.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
