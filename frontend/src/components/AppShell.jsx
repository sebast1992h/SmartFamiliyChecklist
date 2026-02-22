import React, { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';

import { Settings2 } from 'lucide-react';

export default function AppShell({ children }) {
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ||
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });
  const [configMode, setConfigMode] = useState(false);

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  return (
    <div className="min-h-screen bg-white dark:bg-darkbg text-gray-900 dark:text-darktext transition-colors">
      <header className="flex justify-end items-center gap-4 p-4">
        <button
          className={`relative flex items-center px-2 py-1 rounded transition border border-transparent hover:border-primary-400 focus:outline-none ${configMode ? 'bg-primary-100 dark:bg-darkcard border-primary-500' : ''}`}
          onClick={() => setConfigMode((v) => !v)}
          title="Konfigurationsmodus"
          aria-pressed={configMode}
        >
          <Settings2 className={`w-6 h-6 ${configMode ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 dark:text-darkmuted'}`} />
          <span className="sr-only">Konfigurationsmodus</span>
        </button>
        <ThemeToggle dark={dark} setDark={setDark} />
      </header>
      <main className="container mx-auto px-4 pb-8">
        {React.cloneElement(children, { configMode })}
      </main>
      {configMode && (
        <div className="fixed top-0 left-0 w-full z-40">
          <div className="bg-primary-500 text-white text-center py-1 text-xs tracking-wide shadow animate-fade-in">Konfigurationsmodus aktiv</div>
        </div>
      )}
    </div>
  );
}
