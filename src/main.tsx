import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';

// Fonts and icons are installed locally (no Google link needed)
import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import 'material-symbols/outlined.css';

import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* HashRouter works on GitHub Pages without extra settings */}
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);

// Lets the app be installed on the phone and open fast
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  });
}
