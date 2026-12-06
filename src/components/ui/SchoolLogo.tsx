import { useState } from 'react';
import { school } from '../../data/school';

// Shows the official school logo from public/assets/school-logo.png.
// Until that file exists, a plain "AT" tile is shown instead (it is NOT a logo).
export default function SchoolLogo() {
  const [missing, setMissing] = useState(false);

  if (missing) {
    return (
      <div className="h-8 w-8 rounded-xl bg-primary-container text-on-primary flex items-center justify-center font-label-lg text-label-lg shrink-0">
        AT
      </div>
    );
  }

  return (
    <img
      alt={`${school.systemName} logo`}
      className="h-8 w-auto object-contain" style={{ minWidth: 0 }}
      src={school.logoSrc}
      onError={() => setMissing(true)}
    />
  );
}
