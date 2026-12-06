import QRCode from 'qrcode';
import { school } from '../data/school';

export type AttStatus = 'P' | 'A' | 'L' | 'LV';
export type Kind = 'student' | 'staff';

export interface AttRecord {
  personId: string;
  status: AttStatus;
  inTime: string;
  outTime: string;
  method: 'manual' | 'qr';
}

export interface Staff {
  staffId: string;
  name: string;
  designation: string;
  campus: string;
  phone: string;
  status: 'active' | 'left';
}
export type StaffInput = Omit<Staff, 'staffId'> & { staffId?: string };

export const statusInfo: Record<AttStatus, { label: string; color: string }> = {
  P: { label: 'Present', color: '#16a34a' },
  A: { label: 'Absent', color: '#dc2626' },
  L: { label: 'Late', color: '#d97706' },
  LV: { label: 'Leave', color: '#2563eb' },
};

export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const nowTime = () => new Date().toTimeString().slice(0, 5);

export function beep(ok = true) {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    osc.frequency.value = ok ? 880 : 220;
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch { /* sound not available */ }
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

// Opens a printable sheet of ID / QR cards.
export async function printQrCards(people: { id: string; name: string; sub: string; photo?: string }[]) {
  const win = window.open('', '_blank');
  if (!win) throw new Error('Please allow pop-ups to print the cards');
  win.document.write('<p style="font-family:sans-serif">Preparing cards…</p>');
  const cards = await Promise.all(
    people.map(async (p) => {
      const qr = await QRCode.toDataURL(p.id, { margin: 1, width: 240 });
      return `<div class="c"><div class="h">${esc(school.systemName)}</div>
        <div class="b">${p.photo ? `<img class="p" src="${p.photo}">` : '<div class="p"></div>'}<img class="q" src="${qr}"></div>
        <div class="n">${esc(p.name)}</div><div class="s">${esc(p.sub)}</div><div class="i">${esc(p.id)}</div></div>`;
    }),
  );
  win.document.open();
  win.document.write(`<!doctype html><title>QR cards</title><style>
    body{margin:8mm;font-family:sans-serif}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}
    .c{border:1px solid #1d4ed8;border-radius:3mm;padding:3mm;text-align:center;break-inside:avoid}
    .h{font-size:8pt;font-weight:700;color:#1d4ed8}.b{display:flex;gap:2mm;justify-content:center;align-items:center;margin:2mm 0}
    .p{width:20mm;height:25mm;object-fit:cover;background:#e5e7eb;border-radius:1mm}.q{width:28mm;height:28mm}
    .n{font-weight:700;font-size:10pt}.s{font-size:8pt;color:#475569}.i{font-size:9pt;font-weight:700;margin-top:1mm}
    </style><div class="g">${cards.join('')}</div><script>setTimeout(function(){print()},400)</script>`);
  win.document.close();
}
