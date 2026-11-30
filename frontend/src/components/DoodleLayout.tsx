import React, { useState, useEffect, Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { DoodleSidebar } from './DoodleSidebar';
import { ContactModal } from './ContactModal';
import { useMode } from '@/contexts/ModeContext';
import { Moon, Sun } from 'lucide-react';
import ClassySpinner from './ClassySpinner';

interface DoodleLayoutProps {
  children?: React.ReactNode;
}

const RouteContentFallback: React.FC = () => (
  <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 py-16">
    <div className="p-3.5 rounded-full bg-[#faf6f0]/95 dark:bg-[#181920]/95 border-2 border-stone-900 dark:border-stone-700 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000000]">
      <ClassySpinner size="sm" />
    </div>
  </div>
);

export const DoodleLayout: React.FC<DoodleLayoutProps> = ({ children }) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const { isDark, toggleTheme } = useMode();
  const location = useLocation();

  useEffect(() => {
    const handleOpen = () => setContactModalOpen(true);
    window.addEventListener('open-contact-modal', handleOpen);
    return () => window.removeEventListener('open-contact-modal', handleOpen);
  }, []);

  useEffect(() => {
    let rafId: number | null = null;
    const updateProgress = () => {
      rafId = null;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / scrollHeight) * 100)));
      } else {
        setScrollProgress(0);
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateProgress();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [location.pathname]);

  return (
    <div className="min-h-screen text-stone-900 dark:text-stone-100 font-sans selection:bg-[#8b2323] selection:text-white relative transition-colors duration-200">
      {/* ── Japanese Paper Dot-Grid Overlay (Shared GlobalBackground sits at z-0 behind this) ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 bg-[radial-gradient(#d6cec0_1.25px,transparent_1.25px)] dark:bg-[radial-gradient(#2b2e38_1.25px,transparent_1.25px)] [background-size:18px_18px] opacity-75 dark:opacity-60 pointer-events-none"
        />
      </div>

      <DoodleSidebar />

      {/* ── Desktop Floating Theme Switcher Button (Top-Right) ── */}
      <div className="hidden md:flex fixed top-4 right-5 sm:right-7 z-40 items-center">
        <button
          type="button"
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-xl border-2 border-stone-900 dark:border-stone-700 bg-white/95 dark:bg-stone-800/95 backdrop-blur-md text-stone-800 dark:text-stone-200 shadow-[2.5px_2.5px_0px_#1c1917] dark:shadow-[2.5px_2.5px_0px_#000000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1.5px_1.5px_0px_#1c1917] dark:hover:shadow-[1.5px_1.5px_0px_#000000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme mode"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-stone-800" />
          )}
        </button>
      </div>

      {/* Main Content Area — Sidebar & background stay mounted while route content swaps seamlessly */}
      <div className="md:pl-[264px] flex flex-col min-h-screen relative z-10">
        <main className="flex-1 w-full max-w-[1700px] px-4 sm:px-6 md:px-8 lg:px-10 xl:pr-14 py-6 sm:py-8 pb-24 md:pb-8">
          <Suspense fallback={<RouteContentFallback />}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {children ?? <Outlet />}
            </motion.div>
          </Suspense>
        </main>
      </div>

      {/* ── Thin Translucent Line replacing scrollbar ── */}
      <div
        className="fixed right-1.5 sm:right-2 top-0 bottom-0 w-[1.5px] bg-stone-300/60 dark:bg-zinc-800 pointer-events-none z-50"
        aria-hidden="true"
      >
        <div
          className="w-[2.5px] -ml-[0.5px] bg-[#8b2323] dark:bg-rose-500 rounded-full transition-transform duration-75 ease-out shadow-xs"
          style={{
            height: '45px',
            transform: `translateY(${scrollProgress * ((typeof window !== 'undefined' ? window.innerHeight : 800) - 60) / 100}px)`,
          }}
        />
      </div>

      {/* Global Book a Call / Contact Modal */}
      <ContactModal isOpen={contactModalOpen} onClose={() => setContactModalOpen(false)} />
    </div>
  );
};

export default DoodleLayout;
