'use client';

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

export type Theme = 'light' | 'dark';

/** Key localStorage — diselaraskan dengan inline script anti-FOUC di src/app/layout.tsx */
const STORAGE_KEY = 'jasprek-theme';

/** Event internal untuk memberi tahu subscriber bahwa tema berubah di tab ini */
const THEME_CHANGE_EVENT = 'jasprek-theme-change';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

function readStoredTheme(): Theme {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    // localStorage tidak tersedia (private mode / disabled) → default
    return 'light';
  }
}

/** Snapshot di client: localStorage adalah source of truth */
function getSnapshot(): Theme {
  return readStoredTheme();
}

/** Snapshot di server: selalu default (HTML di-inline-script yang menentukan theme awal) */
function getServerSnapshot(): Theme {
  return 'light';
}

function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  // Sinkron otomatis antar tab saat user mengubah tema di tab lain
  window.addEventListener('storage', onStoreChange);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
}

function applyThemeToDocument(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // useSyncExternalStore: server render pakai getServerSnapshot ('light'),
  // lalu React cek getSnapshot() setelah hydration → re-render tanpa hydration error
  // bila tema tersimpan berbeda (pola yang direkomendasikan React untuk external store).
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Re-apply class 'dark' SEBELUM paint. Di production ini no-op (inline script sudah
  // memasang class); di dev, React Strict Mode mereset atribut <html> saat remount.
  // Hanya menyentuh DOM — tanpa setState, jadi tidak memicu cascading render.
  useLayoutEffect(() => {
    applyThemeToDocument(readStoredTheme());
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Persist gagal → tema tetap berlaku via DOM selama sesi ini
    }
    applyThemeToDocument(next);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
