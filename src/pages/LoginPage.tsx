import { useEffect, useRef, useState, type FormEvent } from 'react';
import SchoolLogo from '../components/ui/SchoolLogo';
import { useAuth } from '../context/AuthContext';
import { school } from '../data/school';
import { isLive } from '../lib/api';
import './login.css';

// Rotating 3D point-sphere with glowing links, drawn on a canvas.
function useSphere(ref: React.RefObject<HTMLCanvasElement>) {
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pts = Array.from({ length: 110 }, () => {
      const u = Math.random() * 2 - 1;
      const t = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      return { x: r * Math.cos(t), y: u, z: r * Math.sin(t) };
    });
    let w = 0, h = 0, angle = 0, raf = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.46, cx = w / 2, cy = h / 2;
      const c = Math.cos(angle), s = Math.sin(angle);
      const proj = pts.map((p) => {
        const x = p.x * c - p.z * s, z = p.x * s + p.z * c;
        const k = 1 / (1.9 - z * 0.5);
        return { X: cx + x * R * k * 1.9, Y: cy + p.y * R * k * 1.9, z, k };
      });
      for (let i = 0; i < proj.length; i++)
        for (let j = i + 1; j < proj.length; j++) {
          const dx = proj[i].X - proj[j].X, dy = proj[i].Y - proj[j].Y, d = dx * dx + dy * dy;
          if (d < 4200) {
            ctx.strokeStyle = `rgba(80,190,255,${(1 - d / 4200) * 0.35})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(proj[i].X, proj[i].Y); ctx.lineTo(proj[j].X, proj[j].Y); ctx.stroke();
          }
        }
      for (const p of proj) {
        ctx.fillStyle = `rgba(140,230,255,${0.35 + (p.z + 1) * 0.3})`;
        ctx.shadowColor = '#35a7ff'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(p.X, p.Y, 1.3 + p.k * 1.6, 0, 7); ctx.fill();
      }
      ctx.shadowBlur = 0;
      angle += 0.004;
      if (!still) raf = requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [ref]);
}

export default function LoginPage() {
  const { login, changePin, user, mustChangePin } = useAuth();
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useSphere(canvasRef);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (user && mustChangePin) await changePin(newPin);
      else await login(username, pin);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  const changing = !!user && mustChangePin;
  return (
    <div className="lg-root">
      <canvas ref={canvasRef} className="lg-canvas" />
      <div className="lg-grid" />
      <div className="lg-scene">
        <div className="lg-hero" aria-hidden="true">
          <div className="lg-orbit">
            <div className="lg-ring lg-r1" />
            <div className="lg-ring lg-r2" />
            <div className="lg-cubebox">
              <div className="lg-cube">
                {['lg-f1', 'lg-f2', 'lg-f3', 'lg-f4', 'lg-f5', 'lg-f6'].map((f) => (
                  <div key={f} className={`lg-face ${f}`}>{school.shortName}</div>
                ))}
              </div>
            </div>
          </div>
          <div className="lg-title">
            <h2>{school.productName}</h2>
            <p>Smart School Management • Multi-Campus • Secure</p>
          </div>
        </div>

        <form onSubmit={submit} className="lg-card">
          <div className="lg-logo"><SchoolLogo /></div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 800, fontSize: 18 }}>{school.systemName}</div>
            <div style={{ color: '#9db6dd', fontSize: 13, marginTop: 2 }}>{changing ? 'Choose your own new PIN (6–12 digits)' : 'Sign in to continue'}</div>
          </div>
          {changing ? (
            <input className="lg-input" inputMode="numeric" type="password" placeholder="New PIN" value={newPin} onChange={(e) => setNewPin(e.target.value)} />
          ) : (
            <>
              <input className="lg-input" placeholder="User name" autoCapitalize="none" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
              <input className="lg-input" inputMode="numeric" type="password" placeholder="PIN" autoComplete="current-password" value={pin} onChange={(e) => setPin(e.target.value)} />
            </>
          )}
          {error && <div className="lg-err">{error}</div>}
          <button disabled={busy} className="lg-btn">{busy ? 'Please wait…' : changing ? 'Save PIN' : 'Sign in'}</button>
          <div className="lg-foot">{isLive ? 'Protected by PIN & role-based access' : 'Demo mode – type any user name and PIN'}</div>
        </form>
      </div>
    </div>
  );
}
