import { useCallback, useEffect, useRef, useState } from 'react';
import { call, isLive } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { Student, StudentInput } from '../lib/students';

const DEMO_KEY = 'schoolos-demo-students';
const DEMO_PHOTOS = 'schoolos-demo-photos';

function readDemo<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

function demoIds(existing: Student[], count: number): string[] {
  const max = existing.reduce((m, s) => Math.max(m, Number(/^GR-(\d+)$/.exec(s.studentId)?.[1] ?? 0)), 0);
  return Array.from({ length: count }, (_, i) => `GR-${String(max + i + 1).padStart(4, '0')}`);
}

const chunk = <T,>(list: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));

export function useStudents() {
  const { token } = useAuth();
  const [students, setStudents] = useState<Student[]>(() => (isLive ? [] : readDemo<Student[]>(DEMO_KEY, [])));
  const [photos, setPhotos] = useState<Record<string, string>>(() => (isLive ? {} : readDemo(DEMO_PHOTOS, {})));
  const [loading, setLoading] = useState(isLive);
  const [error, setError] = useState('');
  const loaded = useRef(false);

  useEffect(() => {
    if (!isLive) return;
    let stop = false;
    (async () => {
      try {
        const res = await call<{ ok: boolean; rows: (Student & { hasPhoto: boolean })[] }>('listStudents', {}, token);
        if (stop) return;
        setStudents(res.rows.map(({ hasPhoto: _h, ...s }) => s));
        loaded.current = true;
        setLoading(false);
        for (const ids of chunk(res.rows.filter((r) => r.hasPhoto).map((r) => r.studentId), 40)) {
          const p = await call<{ ok: boolean; photos: Record<string, string> }>('getPhotos', { ids }, token);
          if (stop) return;
          setPhotos((old) => ({ ...old, ...p.photos }));
        }
      } catch (e) {
        if (!stop) { setError(e instanceof Error ? e.message : 'Could not load'); setLoading(false); }
      }
    })();
    return () => { stop = true; };
  }, [token]);

  useEffect(() => {
    if (isLive) return;
    try {
      localStorage.setItem(DEMO_KEY, JSON.stringify(students));
      localStorage.setItem(DEMO_PHOTOS, JSON.stringify(photos));
    } catch { /* storage full – demo only */ }
  }, [students, photos]);

  const upsert = (list: Student[]) =>
    setStudents((old) => {
      const map = new Map(old.map((s) => [s.studentId, s]));
      list.forEach((s) => map.set(s.studentId, s));
      return [...map.values()];
    });

  const save = useCallback(async (input: StudentInput, photo?: string) => {
    let saved: Student;
    if (isLive) saved = (await call<{ ok: boolean; student: Student }>('saveStudent', { student: input, photo }, token)).student;
    else saved = { ...input, studentId: input.studentId || demoIds(students, 1)[0] } as Student;
    upsert([saved]);
    if (photo) setPhotos((p) => ({ ...p, [saved.studentId]: photo }));
  }, [token, students]);

  const bulkAdd = useCallback(async (rows: StudentInput[]) => {
    if (isLive) {
      for (const part of chunk(rows, 100)) {
        const res = await call<{ ok: boolean; students: Student[] }>('bulkAddStudents', { rows: part }, token);
        upsert(res.students);
      }
    } else {
      const ids = demoIds(students, rows.length);
      upsert(rows.map((r, i) => ({ ...r, studentId: r.studentId || ids[i] }) as Student));
    }
  }, [token, students]);

  const savePhotos = useCallback(async (items: { studentId: string; photo: string }[], onProgress?: (done: number) => void) => {
    let done = 0;
    for (const part of chunk(items, 20)) {
      if (isLive) await call('savePhotos', { items: part }, token);
      setPhotos((p) => ({ ...p, ...Object.fromEntries(part.map((i) => [i.studentId, i.photo])) }));
      done += part.length;
      onProgress?.(done);
    }
  }, [token]);

  return { students, photos, loading, error, save, bulkAdd, savePhotos };
}
