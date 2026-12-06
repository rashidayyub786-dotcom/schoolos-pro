import { useState, type FormEvent } from 'react';
import SchoolLogo from '../components/ui/SchoolLogo';
import { useAuth } from '../context/AuthContext';
import { school } from '../data/school';

const field =
  'w-full h-11 px-3 bg-surface rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container';

export default function LoginPage() {
  const { login, changePin, user, mustChangePin } = useAuth();
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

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

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-space-md">
      <form onSubmit={submit} className="w-full max-w-sm bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
        <div className="flex flex-col items-center gap-2 text-center">
          <SchoolLogo />
          <h1 className="font-headline-sm text-headline-sm font-bold text-on-surface">{school.productName}</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{school.systemName}</p>
        </div>
        {user && mustChangePin ? (
          <>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Please choose your own new PIN (6 to 12 digits).</p>
            <input className={field} inputMode="numeric" type="password" placeholder="New PIN" value={newPin} onChange={(e) => setNewPin(e.target.value)} />
          </>
        ) : (
          <>
            <input className={field} placeholder="User name" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} />
            <input className={field} inputMode="numeric" type="password" placeholder="PIN" value={pin} onChange={(e) => setPin(e.target.value)} />
          </>
        )}
        {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
        <button disabled={busy} className="h-11 rounded-lg bg-primary text-on-primary font-semibold disabled:opacity-60">
          {busy ? 'Please wait…' : user && mustChangePin ? 'Save PIN' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
