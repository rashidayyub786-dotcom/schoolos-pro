import { useCallback, useEffect, useState } from 'react';
import { call, isLive } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { admissions as demoRows, admissionsTotal as demoTotal } from '../data/mockDashboard';
import { toRow, type AdmissionInput, type AdmissionRecord } from '../lib/admissions';
import type { AdmissionRow } from '../types/dashboard';

export function useAdmissions() {
  const { token } = useAuth();
  const [rows, setRows] = useState<AdmissionRow[]>(isLive ? [] : demoRows);
  const [total, setTotal] = useState(isLive ? 0 : demoTotal);
  const [loading, setLoading] = useState(isLive);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLive) return;
    setLoading(true);
    call<{ ok: boolean; rows: AdmissionRecord[]; total: number }>('listAdmissions', {}, token)
      .then((res) => {
        setRows(res.rows.map(toRow));
        setTotal(res.total);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  const add = useCallback(
    async (input: AdmissionInput) => {
      let record: AdmissionRecord;
      if (isLive) {
        record = (await call<{ ok: boolean; row: AdmissionRecord }>('addAdmission', { row: input }, token)).row;
      } else {
        record = {
          ...input,
          admissionId: `ADM-DEMO-${String(total + 1).padStart(4, '0')}`,
          enrolledOn: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          state: 'review',
        };
      }
      setRows((old) => [toRow(record), ...old]);
      setTotal((n) => n + 1);
    },
    [token, total],
  );

  return { rows, total, loading, error, add };
}
