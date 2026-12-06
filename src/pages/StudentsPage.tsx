import { useMemo, useState } from 'react';
import Icon from '../components/ui/Icon';
import { fieldClass, ghostBtn, primaryBtn } from '../components/ui/Modal';
import StudentAvatar from '../components/students/StudentAvatar';
import StudentFormModal from '../components/students/StudentFormModal';
import BulkNamesModal from '../components/students/BulkNamesModal';
import BulkPhotosModal from '../components/students/BulkPhotosModal';
import ImportCsvModal from '../components/students/ImportCsvModal';
import { useStudents } from '../hooks/useStudents';
import { isLive } from '../lib/api';
import { campuses, classOptions, downloadText, emptyStudent, toCsv, type Student } from '../lib/students';

type Dialog = null | 'new' | 'names' | 'csv' | 'photos' | Student;

export default function StudentsPage() {
  const { students, photos, loading, error, save, bulkAdd, savePhotos } = useStudents();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [query, setQuery] = useState('');
  const [campus, setCampus] = useState('');
  const [className, setClassName] = useState('');
  const [status, setStatus] = useState('active');

  const rows = useMemo(() => {
    const text = query.trim().toLowerCase();
    return students.filter((s) =>
      (!text || [s.name, s.fatherName, s.studentId, s.phone].some((v) => v.toLowerCase().includes(text))) &&
      (!campus || s.campus === campus) && (!className || s.className === className) && (!status || s.status === status));
  }, [students, query, campus, className, status]);

  const withPhoto = students.filter((s) => photos[s.studentId]).length;
  const btn = `${ghostBtn} !h-9 !px-3 flex items-center gap-1 whitespace-nowrap`;

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-sm">
        <div>
          <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Students</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {students.length} registered • {students.filter((s) => s.status === 'active').length} active • {withPhoto} with photo
            {!isLive && ' • Demo mode (saved only on this phone)'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={`${primaryBtn} !h-9 !px-3 flex items-center gap-1`} onClick={() => setDialog('new')}><Icon name="person_add" className="text-[18px]" />Add Student</button>
          <button className={btn} onClick={() => setDialog('names')}><Icon name="format_list_numbered" className="text-[18px]" />Bulk Names</button>
          <button className={btn} onClick={() => setDialog('csv')}><Icon name="upload_file" className="text-[18px]" />Import Excel</button>
          <button className={btn} onClick={() => setDialog('photos')}><Icon name="add_photo_alternate" className="text-[18px]" />Bulk Photos</button>
          <button className={btn} disabled={!rows.length} onClick={() => downloadText('students.csv', toCsv(rows))}><Icon name="download" className="text-[18px]" />Export</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <input className={`${fieldClass} col-span-2 lg:col-span-1`} placeholder="Search name, GR, phone…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className={fieldClass} value={campus} onChange={(e) => setCampus(e.target.value)}><option value="">All campuses</option>{campuses.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={fieldClass} value={className} onChange={(e) => setClassName(e.target.value)}><option value="">All classes</option>{classOptions.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={fieldClass} value={status} onChange={(e) => setStatus(e.target.value)}><option value="active">Active</option><option value="left">Left</option><option value="">All</option></select>
      </div>

      {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
      {loading && <p className="font-body-sm text-body-sm text-on-surface-variant">Loading from Google Sheet…</p>}

      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left min-w-[640px]">
          <thead>
            <tr className="font-label-sm text-label-sm text-on-surface-variant border-b border-outline-variant/20">
              <th className="py-2.5 px-space-md font-semibold">Student</th>
              <th className="py-2.5 px-space-md font-semibold">GR</th>
              <th className="py-2.5 px-space-md font-semibold">Class</th>
              <th className="py-2.5 px-space-md font-semibold">Campus</th>
              <th className="py-2.5 px-space-md font-semibold">Phone</th>
              <th className="py-2.5 px-space-md" />
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.studentId} className="border-b border-outline-variant/10 hover:bg-surface-container-low">
                <td className="py-2 px-space-md">
                  <div className="flex items-center gap-3">
                    <StudentAvatar name={s.name} src={photos[s.studentId]} />
                    <div>
                      <div className="font-label-lg text-label-lg text-on-surface">{s.name}</div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">{s.fatherName && `Father: ${s.fatherName}`}</div>
                    </div>
                  </div>
                </td>
                <td className="py-2 px-space-md font-body-sm text-body-sm">{s.studentId}</td>
                <td className="py-2 px-space-md font-body-sm text-body-sm">{s.className} {s.section}</td>
                <td className="py-2 px-space-md font-body-sm text-body-sm">{s.campus}</td>
                <td className="py-2 px-space-md font-body-sm text-body-sm">{s.phone}</td>
                <td className="py-2 px-space-md text-right">
                  <button className="text-primary font-semibold font-body-sm text-body-sm" onClick={() => setDialog(s)}>Edit</button>
                </td>
              </tr>
            ))}
            {!rows.length && !loading && (
              <tr><td colSpan={6} className="py-10 text-center font-body-sm text-body-sm text-on-surface-variant">No students yet. Use “Add Student”, “Bulk Names” or “Import Excel”.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {dialog === 'new' && <StudentFormModal initial={emptyStudent()} onClose={() => setDialog(null)} onSave={save} />}
      {dialog && typeof dialog === 'object' && (
        <StudentFormModal initial={dialog} photo={photos[dialog.studentId]} onClose={() => setDialog(null)} onSave={save} />
      )}
      {dialog === 'names' && <BulkNamesModal onClose={() => setDialog(null)} onSave={bulkAdd} />}
      {dialog === 'csv' && <ImportCsvModal onClose={() => setDialog(null)} onSave={bulkAdd} />}
      {dialog === 'photos' && <BulkPhotosModal students={students} onClose={() => setDialog(null)} onSave={savePhotos} />}
    </div>
  );
}
