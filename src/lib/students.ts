import { campuses } from './admissions';

export interface Student {
  studentId: string;
  name: string;
  fatherName: string;
  phone: string;
  dob: string;
  gender: string;
  className: string;
  section: string;
  campus: string;
  admissionDate: string;
  address: string;
  bform: string;
  status: 'active' | 'left';
  remarks: string;
}
export type StudentInput = Omit<Student, 'studentId'> & { studentId?: string };

export const classOptions = [
  'Playgroup', 'Nursery', 'Prep',
  'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5',
  'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10',
];
export const sectionOptions = ['A', 'B', 'C'];
export { campuses };

export function emptyStudent(campus = campuses[0]): StudentInput {
  return {
    name: '', fatherName: '', phone: '', dob: '', gender: 'Male', className: 'Grade 1', section: 'A', campus,
    admissionDate: '', address: '', bform: '', status: 'active', remarks: '',
  };
}

export const normKey = (s: string) => s.toLowerCase().replace(/\.[a-z0-9]{2,4}$/, '').replace(/[^a-z0-9]/g, '');

// "Ali Khan", "Ali Khan, Ahmed Khan" or "Ali Khan - Ahmed Khan" per line.
export function parseNamesList(text: string): { name: string; fatherName: string }[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*\d+[.)-]\s+/, '').trim())
    .filter(Boolean)
    .map((line) => {
      const [name, father] = line.split(/\s*[,\t]\s*|\s+-\s+/);
      return { name: (name ?? '').trim(), fatherName: (father ?? '').trim() };
    })
    .filter((r) => r.name);
}

const headerMap: Record<string, keyof Student> = {
  name: 'name', studentname: 'name', student: 'name',
  father: 'fatherName', fathername: 'fatherName', parent: 'fatherName',
  phone: 'phone', mobile: 'phone', contact: 'phone', whatsapp: 'phone',
  dob: 'dob', dateofbirth: 'dob', birthdate: 'dob',
  gender: 'gender', sex: 'gender',
  class: 'className', classname: 'className', grade: 'className',
  section: 'section', campus: 'campus',
  gr: 'studentId', grno: 'studentId', studentid: 'studentId', id: 'studentId', regno: 'studentId',
  address: 'address', bform: 'bform', cnic: 'bform', remarks: 'remarks', admissiondate: 'admissionDate',
};

function splitCsvLine(line: string, sep: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((c) => c.trim());
}

export function parseCsv(text: string, defaults: StudentInput): { rows: StudentInput[]; unknown: string[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { rows: [], unknown: [] };
  const sep = lines[0].includes('\t') ? '\t' : ',';
  const heads = splitCsvLine(lines[0], sep).map((h) => headerMap[normKey(h)]);
  const unknown = splitCsvLine(lines[0], sep).filter((_, i) => !heads[i]);
  const rows = lines.slice(1).map((line) => {
    const cells = splitCsvLine(line, sep);
    const row: StudentInput = { ...defaults };
    heads.forEach((key, i) => {
      if (key && cells[i]) (row as unknown as Record<string, string>)[key] = cells[i];
    });
    return row;
  }).filter((r) => r.name);
  return { rows, unknown };
}

export function toCsv(list: Student[]): string {
  const cols: (keyof Student)[] = ['studentId', 'name', 'fatherName', 'phone', 'dob', 'gender', 'className', 'section', 'campus', 'admissionDate', 'address', 'bform', 'status', 'remarks'];
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return [cols.join(','), ...list.map((s) => cols.map((c) => esc(String(s[c] ?? ''))).join(','))].join('\n');
}

export function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Match picture file names to students: file name = GR number or full student name.
export function matchFile(fileName: string, students: Student[]): Student | undefined {
  const key = normKey(fileName);
  return students.find((s) => normKey(s.studentId) === key) ?? students.find((s) => normKey(s.name) === key);
}
