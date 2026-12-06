import { useEffect, useState } from 'react';
import Icon from './Icon';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isInstalled =
  window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

// "Install app" button: adds SchoolOS Pro to the phone home screen.
export default function InstallButton() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isInstalled || (!promptEvent && !isIos)) return null;

  const install = async () => {
    if (promptEvent) {
      await promptEvent.prompt();
      setPromptEvent(null);
    } else {
      setShowHelp((value) => !value);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={install}
        className="h-9 px-2.5 rounded-lg bg-secondary-container text-on-secondary-container font-label-md text-label-md flex items-center gap-1 hover:opacity-90 transition-opacity"
      >
        <Icon name="install_mobile" className="text-[18px]" />
        <span className="hidden sm:inline">Install App</span>
      </button>
      {showHelp && (
        <div className="absolute right-0 top-11 w-60 p-3 rounded-lg bg-inverse-surface text-inverse-on-surface font-body-sm text-body-sm shadow-xl z-50">
          iPhone: tap the Share button, then “Add to Home Screen”.
        </div>
      )}
    </div>
  );
}
