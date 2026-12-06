import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

// The frame shared by every page: sidebar on the left, header on top, page content in the middle.
// On wide screens it looks exactly like the Stitch design. On a phone the sidebar becomes a slide-in menu.
export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the phone menu after choosing a page
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <Sidebar open={menuOpen} />
      {menuOpen && (
        <div className="fixed inset-0 bg-on-background/50 z-40 lg:hidden" onClick={() => setMenuOpen(false)} />
      )}
      <div className="lg:pl-[260px]">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="relative pt-[68px] min-h-screen bg-background w-full px-4 sm:px-8 pb-12 max-w-[1600px] mx-auto">
          <div className="flex flex-col w-full pt-4 lg:pt-0">
            <Outlet />
          </div>
        </main>
      </div>
    </>
  );
}
