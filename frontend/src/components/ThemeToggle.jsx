import React from 'react';

export default function ThemeToggle({ dark, setDark }) {
  return (
    <label className="flex items-center cursor-pointer select-none gap-2">
      <span className="text-xs text-gray-500 dark:text-darkmuted">🌞</span>
      <input
        type="checkbox"
        checked={dark}
        onChange={() => setDark(!dark)}
        className="sr-only"
        aria-label="Dark Mode Toggle"
      />
      <div className="relative w-10 h-5 bg-gray-300 dark:bg-darkcard rounded-full transition-colors">
        <div
          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white dark:bg-darkmuted shadow transition-transform ${dark ? 'translate-x-5' : ''}`}
          style={{ transition: 'transform 0.2s' }}
        />
      </div>
      <span className="text-xs text-gray-500 dark:text-darkmuted">🌙</span>
    </label>
  );
}
