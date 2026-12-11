import { useState } from 'react';

export type Accent = {
  id: string;
  name: string;
  /** Deep tone: solid buttons and text selection, always under white text. */
  deep: string;
  /** Bright tone: the highlighter, and fine lines in dark mode. Always under dark text. */
  bright: string;
};

// Every deep tone keeps white text readable, and every bright tone keeps dark
// text readable and stays visible on the dark background.
export const ACCENTS: Accent[] = [
  { id: 'wine', name: 'Wine', deep: '#880830', bright: '#ff4d6d' },
  { id: 'crimson', name: 'Crimson', deep: '#a3122a', bright: '#ff5c5c' },
  { id: 'coral', name: 'Coral', deep: '#b23a1e', bright: '#ff7a59' },
  { id: 'rust', name: 'Rust', deep: '#9a3b0c', bright: '#f58a4b' },
  { id: 'amber', name: 'Amber', deep: '#8a5200', bright: '#ffb547' },
  { id: 'gold', name: 'Gold', deep: '#7a5c00', bright: '#f2c94c' },
  { id: 'olive', name: 'Olive', deep: '#5c6410', bright: '#c5d24a' },
  { id: 'lime', name: 'Lime', deep: '#3f6b12', bright: '#9bd64a' },
  { id: 'forest', name: 'Forest', deep: '#1f6b3a', bright: '#4fce7e' },
  { id: 'emerald', name: 'Emerald', deep: '#0b6b55', bright: '#34d3a6' },
  { id: 'teal', name: 'Teal', deep: '#0a6670', bright: '#2fcfd6' },
  { id: 'cyan', name: 'Cyan', deep: '#0b6387', bright: '#45c4f0' },
  { id: 'sky', name: 'Sky', deep: '#14599c', bright: '#5aaeff' },
  { id: 'cobalt', name: 'Cobalt', deep: '#1f47b8', bright: '#7096ff' },
  { id: 'indigo', name: 'Indigo', deep: '#3a3aa8', bright: '#8f8cff' },
  { id: 'violet', name: 'Violet', deep: '#5b2fa8', bright: '#a984ff' },
  { id: 'purple', name: 'Purple', deep: '#74279a', bright: '#c77dff' },
  { id: 'orchid', name: 'Orchid', deep: '#8c1f84', bright: '#e86fdc' },
  { id: 'magenta', name: 'Magenta', deep: '#9c1463', bright: '#ff5fb0' },
  { id: 'slate', name: 'Slate', deep: '#3f4a5a', bright: '#a9b8cc' },
];

const KEY = 'accent';

function storedAccent(): Accent {
  try {
    const id = localStorage.getItem(KEY);
    return ACCENTS.find((accent) => accent.id === id) ?? ACCENTS[0];
  } catch {
    return ACCENTS[0];
  }
}

function apply(accent: Accent) {
  const root = document.documentElement.style;
  root.setProperty('--brand', accent.deep);
  root.setProperty('--bright', accent.bright);
}

/** Applies the saved accent colour before the first paint. */
export function applyStoredAccent() {
  apply(storedAccent());
}

/** The accent colour in use, and a way to change it. The choice is saved in local storage. */
export function useAccent(): [Accent, (accent: Accent) => void] {
  const [accent, setAccent] = useState<Accent>(storedAccent);

  const choose = (next: Accent) => {
    apply(next);
    try {
      localStorage.setItem(KEY, next.id);
    } catch {
      // Storage is unavailable; the choice still applies until the page closes.
    }
    setAccent(next);
  };

  return [accent, choose];
}
