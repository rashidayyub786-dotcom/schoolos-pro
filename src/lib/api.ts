import { API_URL } from '../config/backend';

export const isLive = API_URL.length > 0;

export interface SessionUser {
  username: string;
  name: string;
  role: string;
  campus: string;
}

// text/plain avoids the browser "preflight" request that Google Apps Script cannot answer.
export async function call<T extends { ok: boolean }>(
  action: string,
  payload: Record<string, unknown> = {},
  token?: string,
): Promise<T> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, token, ...payload }),
  });
  const data = (await response.json()) as T & { error?: string };
  if (!data.ok) throw new Error(data.error || 'Request failed');
  return data;
}
