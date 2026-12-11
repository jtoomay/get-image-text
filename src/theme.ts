import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const KEY = 'theme';
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

/** Applies a saved choice before the first paint. Without one, the CSS follows the system setting. */
export function applyStoredTheme() {
  const theme = storedTheme();
  if (theme) document.documentElement.dataset.theme = theme;
}

/** The theme in use, and a way to switch it. The system setting applies until the user chooses. */
export function useTheme(): [Theme, () => void] {
  const [chosen, setChosen] = useState<Theme | null>(storedTheme);
  const [system, setSystem] = useState<Theme>(systemDark.matches ? 'dark' : 'light');

  useEffect(() => {
    const update = () => setSystem(systemDark.matches ? 'dark' : 'light');
    systemDark.addEventListener('change', update);
    return () => systemDark.removeEventListener('change', update);
  }, []);

  const theme = chosen ?? system;

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Storage is unavailable; the choice still applies until the page closes.
    }
    setChosen(next);
  };

  return [theme, toggle];
}
