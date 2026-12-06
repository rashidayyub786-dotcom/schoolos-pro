import { useCallback, useEffect, useMemo, useState } from 'react';
import { call, isLive } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { TableDef } from '../config/tables';

export type Row = Record<string, string>;

function readDemo(name: string): Row[] {
  try {
    return JSON.parse(localStorage.getItem(`schoolos-demo-t-${name}`) ?? '[]');
  } catch {
    return [];
  }
}

export const num = (v: string | undefined) => Number(v) || 0;
export const money = (v: number) => `Rs ${Math.round(v).toLocaleString('en-PK')}`;

// Reads/writes one Google-Sheet table (or this phone's demo storage when the backend is not connected).
export function useTable(def: TableDef, where?: Row) {
  const { token } = useAuth();
  const whereKey = JSON.stringify(where ?? {});
  const [all, setAll] = useState<Row[]>(() => (isLive ? [] : readDemo(def.name)));
  const [loading, setLoading] = useState(isLive);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!isLive) { if (tick) setAll(readDemo(def.name)); return; }
    let stop = false;
    setLoading(true);
    call<{ ok: boolean; rows: Row[] }>('tableList', { table: def.name, cols: def.cols, where: JSON.parse(whereKey) }, token)
      .then((res) => { if (!stop) { setAll(res.rows); setError(''); } })
      .catch((e: Error) => !stop && setError(e.message))
      .finally(() => !stop && setLoading(false));
    return () => { stop = true; };
  }, [def, token, whereKey, tick]);

  const rows = useMemo(() => {
    const w = JSON.parse(whereKey) as Row;
    return all.filter((r) => Object.entries(w).every(([k, v]) => r[k] === v));
  }, [all, whereKey]);

  const merge = (saved: Row[]) =>
    setAll((old) => {
      const id = def.cols[0];
      const map = new Map(old.map((r) => [r[id], r]));
      saved.forEach((r) => map.set(r[id], r));
      const next = [...map.values()];
      if (!isLive) {
        try { localStorage.setItem(`schoolos-demo-t-${def.name}`, JSON.stringify(next)); } catch { /* demo only */ }
      }
      return next;
    });

  const save = useCallback(async (list: Partial<Row>[]): Promise<Row[]> => {
    const id = def.cols[0];
    let saved: Row[] = [];
    if (isLive) {
      for (let i = 0; i < list.length; i += 150) {
        const res = await call<{ ok: boolean; rows: Row[] }>('tableSave', { table: def.name, cols: def.cols, rows: list.slice(i, i + 150) }, token);
        saved = saved.concat(res.rows);
      }
    } else {
      const existing = readDemo(def.name);
      let n = existing.reduce((m, r) => Math.max(m, Number(new RegExp(`^${def.prefix}-(\\d+)$`).exec(r[id])?.[1] ?? 0)), 0);
      const byId = new Map(existing.map((r) => [r[id], r]));
      saved = list.map((r) => {
        const rid = r[id] || `${def.prefix}-${String(++n).padStart(4, '0')}`;
        const rec: Row = { ...(byId.get(rid) ?? {}), ...(r as Row), [id]: rid, updatedAt: new Date().toISOString() };
        byId.set(rid, rec);
        return rec;
      });
    }
    merge(saved);
    return saved;
  }, [def, token]);

  const remove = useCallback(async (ids: string[]) => {
    if (isLive) await call('tableDelete', { table: def.name, cols: def.cols, ids }, token);
    setAll((old) => {
      const next = old.filter((r) => !ids.includes(r[def.cols[0]]));
      if (!isLive) {
        try { localStorage.setItem(`schoolos-demo-t-${def.name}`, JSON.stringify(next)); } catch { /* demo only */ }
      }
      return next;
    });
  }, [def, token]);

  return { rows, loading, error, save, remove, reload: () => setTick((t) => t + 1) };
}
