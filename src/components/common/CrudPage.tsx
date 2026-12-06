import { useMemo, useState, type ReactNode } from 'react';
import Icon from '../ui/Icon';
import Modal, { fieldClass, ghostBtn, primaryBtn } from '../ui/Modal';
import { useTable, type Row } from '../../hooks/useTable';
import { useAuth } from '../../context/AuthContext';
import { isLive } from '../../lib/api';
import { campuses, classOptions, downloadText, sectionOptions } from '../../lib/students';
import type { TableDef } from '../../config/tables';

export interface Field {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'campus' | 'class' | 'section';
  options?: string[];
  required?: boolean;
  list?: boolean;
  placeholder?: string;
  def?: string;
}

interface Props {
  title: string;
  subtitle?: string;
  def: TableDef;
  fields: Field[];
  filters?: ('campus' | 'className' | 'section')[];
  addLabel?: string;
  actions?: (row: Row, api: { save: (r: Partial<Row>[]) => Promise<Row[]>; reload: () => void }) => ReactNode;
  header?: ReactNode;
  noDelete?: boolean;
}

const today = () => new Date().toISOString().slice(0, 10);

export default function CrudPage({ title, subtitle, def, fields, filters = [], addLabel = 'Add', actions, header, noDelete }: Props) {
  const { user } = useAuth();
  const own = user && user.role !== 'principal' && user.campus !== 'All' ? user.campus : '';
  const { rows, loading, error, save, remove, reload } = useTable(def);
  const [query, setQuery] = useState('');
  const [flt, setFlt] = useState<Record<string, string>>({});
  const [edit, setEdit] = useState<Row | null>(null);
  const [form, setForm] = useState<Row>({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const listFields = fields.filter((f) => f.list !== false).slice(0, 7);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => (!q || Object.values(r).some((v) => v.toLowerCase().includes(q))) && Object.entries(flt).every(([k, v]) => !v || r[k] === v)).reverse();
  }, [rows, query, flt]);

  const open = (row?: Row) => {
    const base: Row = {};
    fields.forEach((f) => {
      base[f.key] = row?.[f.key] ?? f.def ?? (f.type === 'campus' ? own || campuses[0] : f.type === 'date' ? today() : f.type === 'select' ? f.options?.[0] ?? '' : f.type === 'class' ? classOptions[3] : f.type === 'section' ? 'A' : '');
    });
    if (row) base[def.cols[0]] = row[def.cols[0]];
    setForm(base);
    setEdit(row ?? {});
    setMsg('');
  };

  async function submit() {
    const miss = fields.find((f) => f.required && !form[f.key]?.trim());
    if (miss) return setMsg(`${miss.label} is required`);
    setBusy(true);
    try {
      await save([form]);
      setEdit(null);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setBusy(false);
    }
  }

  const input = (f: Field) => {
    const common = { className: fieldClass, value: form[f.key] ?? '', onChange: (e: { target: { value: string } }) => setForm((o) => ({ ...o, [f.key]: e.target.value })) };
    if (f.type === 'textarea') return <textarea {...common} className={`${fieldClass} h-24 py-2`} placeholder={f.placeholder} />;
    const opts = f.type === 'campus' ? campuses : f.type === 'class' ? classOptions : f.type === 'section' ? sectionOptions : f.options;
    if (opts) return <select {...common} disabled={f.type === 'campus' && !!own}>{opts.map((o) => <option key={o}>{o}</option>)}</select>;
    return <input {...common} type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} placeholder={f.placeholder} />;
  };

  return (
    <div className="py-space-md flex flex-col gap-space-md">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-sm">
        <div>
          <h1 className="font-headline-md text-headline-md font-bold text-on-surface">{title}</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{subtitle ? `${subtitle} • ` : ''}{rows.length} records{!isLive && ' • Demo mode'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={`${primaryBtn} !h-9 !px-3 flex items-center gap-1`} onClick={() => open()}><Icon name="add" className="text-[18px]" />{addLabel}</button>
          <button className={`${ghostBtn} !h-9 !px-3 flex items-center gap-1`} disabled={!shown.length} onClick={() => downloadText(`${def.name}.csv`, [fields.map((f) => f.label).join(','), ...shown.map((r) => fields.map((f) => `"${(r[f.key] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n'))}>
            <Icon name="download" className="text-[18px]" />Export
          </button>
        </div>
      </div>
      {header}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <input className={`${fieldClass} col-span-2 lg:col-span-1`} placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} />
        {filters.includes('campus') && <select className={fieldClass} value={flt.campus ?? ''} onChange={(e) => setFlt((o) => ({ ...o, campus: e.target.value }))}><option value="">All campuses</option>{campuses.map((c) => <option key={c}>{c}</option>)}</select>}
        {filters.includes('className') && <select className={fieldClass} value={flt.className ?? ''} onChange={(e) => setFlt((o) => ({ ...o, className: e.target.value }))}><option value="">All classes</option>{classOptions.map((c) => <option key={c}>{c}</option>)}</select>}
        {filters.includes('section') && <select className={fieldClass} value={flt.section ?? ''} onChange={(e) => setFlt((o) => ({ ...o, section: e.target.value }))}><option value="">All sections</option>{sectionOptions.map((c) => <option key={c}>{c}</option>)}</select>}
      </div>
      {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
      {loading && <p className="font-body-sm text-body-sm text-on-surface-variant">Loading from Google Sheet…</p>}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left min-w-[560px]">
          <thead>
            <tr className="font-label-sm text-label-sm text-on-surface-variant border-b border-outline-variant/20">
              {listFields.map((f) => <th key={f.key} className="py-2.5 px-space-md font-semibold">{f.label}</th>)}
              <th />
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r[def.cols[0]]} className="border-b border-outline-variant/10 hover:bg-surface-container-low">
                {listFields.map((f) => <td key={f.key} className="py-2 px-space-md font-body-sm text-body-sm max-w-[260px] truncate">{r[f.key]}</td>)}
                <td className="py-2 px-space-md text-right whitespace-nowrap">
                  {actions?.(r, { save, reload })}
                  <button className="text-primary font-semibold font-body-sm text-body-sm ml-3" onClick={() => open(r)}>Edit</button>
                  {!noDelete && <button className="text-error font-semibold font-body-sm text-body-sm ml-3" onClick={() => window.confirm('Delete this record?') && remove([r[def.cols[0]]]).catch((e: Error) => setMsg(e.message))}>Delete</button>}
                </td>
              </tr>
            ))}
            {!shown.length && !loading && <tr><td colSpan={listFields.length + 1} className="py-10 text-center font-body-sm text-body-sm text-on-surface-variant">Nothing here yet. Use “{addLabel}”.</td></tr>}
          </tbody>
        </table>
      </div>
      {msg && !edit && <p className="font-body-sm text-body-sm text-error">{msg}</p>}
      {edit && (
        <Modal title={edit[def.cols[0]] ? `Edit ${edit[def.cols[0]]}` : addLabel} onClose={() => setEdit(null)} wide>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
            {fields.map((f) => (
              <label key={f.key} className={`flex flex-col gap-1 ${f.type === 'textarea' ? 'sm:col-span-2' : ''}`}>
                <span className="font-label-sm text-label-sm text-on-surface-variant">{f.label}{f.required && ' *'}</span>
                {input(f)}
              </label>
            ))}
          </div>
          {msg && <p className="font-body-sm text-body-sm text-error">{msg}</p>}
          <div className="flex gap-2 justify-end">
            <button className={ghostBtn} onClick={() => setEdit(null)}>Cancel</button>
            <button className={primaryBtn} disabled={busy} onClick={submit}>{busy ? 'Saving…' : 'Save'}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
