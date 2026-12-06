import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import Modal, { ghostBtn } from '../ui/Modal';
import { beep } from '../../lib/attendance';

interface Props {
  title: string;
  // Return a message to show (e.g. "Ali Khan – Present") or null if the code is unknown.
  onScan: (code: string) => string | null;
  onClose: () => void;
}

export default function QrScannerModal({ title, onScan, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const handler = useRef(onScan);
  handler.current = onScan;
  const [log, setLog] = useState<{ text: string; ok: boolean }[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let stream: MediaStream | undefined;
    let timer = 0;
    let dead = false;
    const last = { text: '', at: 0 };
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const tick = () => {
      const v = videoRef.current;
      if (v && ctx && v.readyState >= 2 && v.videoWidth) {
        const w = Math.min(v.videoWidth, 640);
        const h = Math.round((v.videoHeight * w) / v.videoWidth);
        canvas.width = w;
        canvas.height = h;
        ctx.drawImage(v, 0, 0, w, h);
        const hit = jsQR(ctx.getImageData(0, 0, w, h).data, w, h);
        const now = Date.now();
        if (hit?.data && (hit.data !== last.text || now - last.at > 3500)) {
          last.text = hit.data;
          last.at = now;
          const msg = handler.current(hit.data.trim());
          beep(!!msg);
          setLog((old) => [{ text: msg ?? `Unknown code: ${hit.data.slice(0, 20)}`, ok: !!msg }, ...old].slice(0, 6));
        }
      }
      if (!dead) timer = window.setTimeout(tick, 150);
    };

    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((s) => {
        if (dead) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          void videoRef.current.play();
        }
        tick();
      })
      .catch(() => setError('Camera could not be opened. Please allow camera permission for this site.'));

    return () => {
      dead = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <Modal title={title} onClose={onClose}>
      {error ? (
        <p className="font-body-sm text-body-sm text-error">{error}</p>
      ) : (
        <video ref={videoRef} playsInline muted className="w-full rounded-lg bg-black aspect-square object-cover" />
      )}
      <div className="flex flex-col gap-1 min-h-[96px]">
        {log.length === 0 && !error && <p className="font-body-sm text-body-sm text-on-surface-variant">Hold the card's QR in front of the camera…</p>}
        {log.map((l, i) => (
          <p key={i} className="font-body-sm text-body-sm font-semibold" style={{ color: l.ok ? '#16a34a' : '#dc2626' }}>{l.ok ? '✓' : '✗'} {l.text}</p>
        ))}
      </div>
      <button className={ghostBtn} onClick={onClose}>Done</button>
    </Modal>
  );
}
