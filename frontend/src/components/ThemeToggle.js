'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export function ThemeToggle({ variant = 'nav', className = '' }) {
  const { resolvedTheme, toggleTheme, mounted } = useTheme();

  const base =
    variant === 'floating'
      ? 'p-2.5 rounded-xl bg-white/80 dark:bg-white/10 backdrop-blur-md border border-slate-200/60 dark:border-white/20 text-slate-700 dark:text-white hover:bg-white dark:hover:bg-white/20 shadow-sm transition-all'
      : 'p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50 transition-all';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`${base} ${className}`}
      title={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {mounted ? (
        resolvedTheme === 'dark' ? (
          <Sun className="w-5 h-5" />
        ) : (
          <Moon className="w-5 h-5" />
        )
      ) : (
        <Moon className="w-5 h-5 opacity-50" />
      )}
    </button>
  );
}
