import { school } from '../data/school';

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

// Opens a printable page (use "Save as PDF" in the print dialog to keep a copy).
export function printHtml(title: string, body: string, css = '') {
  const win = window.open('', '_blank');
  if (!win) throw new Error('Please allow pop-ups to print');
  win.document.write(`<!doctype html><title>${esc(title)}</title><style>
    body{font-family:Arial,sans-serif;margin:10mm;color:#111}h1,h2,h3{margin:0}
    .hd{text-align:center;border-bottom:2px solid #1d4ed8;padding-bottom:4px;margin-bottom:8px}
    .hd b{font-size:15pt;color:#1d4ed8}.hd div{font-size:9pt;color:#475569}
    table{width:100%;border-collapse:collapse;font-size:10pt}td,th{border:1px solid #94a3b8;padding:3px 6px;text-align:left}
    .r{text-align:right}.box{break-inside:avoid;border:1px dashed #64748b;padding:8px;margin-bottom:8px}
    ${css}</style>${body}<script>setTimeout(function(){print()},400)</script>`);
  win.document.close();
}

export const letterhead = (sub = '') =>
  `<div class="hd"><b>${esc(school.systemName)}</b><div>${esc(school.location)}${sub ? ' • ' + esc(sub) : ''}</div></div>`;

export const waLink = (phone: string, text: string) => {
  let d = phone.replace(/\D/g, '');
  if (d.startsWith('0')) d = '92' + d.slice(1);
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
};
