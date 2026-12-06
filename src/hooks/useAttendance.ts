import { useCallback, useEffect, useState } from 'react';
import { call, isLive } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { AttRecord, Kind, Staff, StaffInput } from '../lib/attendance';

function readDemo<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
const writeDemo = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* demo only */ }
};

export function useAttendance(kind: Kind, date: string) {
  const { token } = useAuth();
  const demoKey = `schoolos-demo-att-${kind}-${date}`;
  const [records, setRecords] = useState<Record<string, AttRecord>>(() => (isLive ? {} : readDemo(demoKey, {})));
  const [loading, setLoading] = useState(isLive);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLive) { setRecords(readDemo(demoKey, {})); return; }
    let stop = false;
    setLoading(true);
    setError('');
    call<{ ok: boolean; records: (Omit<AttRecord, 'method'> & { method: string })[] }>('listAttendance', { kind, date }, token)
      .then((res) => !stop && setRecords(Object.fromEntries(res.records.map((r) => [r.personId, r as AttRecord]))))
      .catch((e: Error) => !stop && setError(e.message))
      .finally(() => !stop && setLoading(false));
    return () => { stop = true; };
  }, [token, kind, date, demoKey]);

  const save = useCallback(async (list: AttRecord[]) => {
    if (!list.length) return;
    if (isLive) {
      for (let i = 0; i < list.length; i += 150) await call('saveAttendance', { kind, date, records: list.slice(i, i + 150) }, token);
    }
    setRecords((old) => {
      const next = { ...old, ...Object.fromEntries(list.map((r) => [r.personId, r])) };
      if (!isLive) writeDemo(demoKey, next);
      return next;
    });
  }, [token, kind, date, demoKey]);

  return { records, loading, error, save };
}

const STAFF_KEY = 'schoolos-demo-staff';

export function useStaff() {
  const { token } = useAuth();
  const [staff, setStaff] = useState<Staff[]>(() => (isLive ? [] : readDemo<Staff[]>(STAFF_KEY, [])));
  const [loading, setLoading] = useState(isLive);

  useEffect(() => {
    if (!isLive) return;
    call<{ ok: boolean; rows: Staff[] }>('listStaff', {}, token)
      .then((res) => setStaff(res.rows))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [token]);

  const saveStaff = useCallback(async (list: StaffInput[]) => {
    let saved: Staff[];
    if (isLive) saved = (await call<{ ok: boolean; staff: Staff[] }>('saveStaff', { staff: list }, token)).staff;
    else {
      const max = staff.reduce((m, s) => Math.max(m, Number(/^ST-(\d+)$/.exec(s.staffId)?.[1] ?? 0)), 0);
      let n = max;
      saved = list.map((s) => ({ ...s, staffId: s.staffId || `ST-${String(++n).padStart(4, '0')}` }));
    }
    setStaff((old) => {
      const map = new Map(old.map((s) => [s.staffId, s]));
      saved.forEach((s) => map.set(s.staffId, s));
      const next = [...map.values()];
      if (!isLive) writeDemo(STAFF_KEY, next);
      return next;
    });
  }, [token, staff]);

  return { staff, loading, saveStaff };
}
