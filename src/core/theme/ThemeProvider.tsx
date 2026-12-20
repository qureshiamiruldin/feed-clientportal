import { useEffect, type ReactNode } from 'react';
import { useUiStore } from './uiStore';

const mq = () => window.matchMedia?.('(prefers-color-scheme: dark)');

/** Applies the `dark` class on <html> from the stored theme, following the OS when set to "system". */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useUiStore((s) => s.theme);
  useEffect(() => {
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && !!mq()?.matches);
      document.documentElement.classList.toggle('dark', dark);
    };
    apply();
    const m = mq();
    if (theme !== 'system' || !m) return;
    m.addEventListener('change', apply);
    return () => m.removeEventListener('change', apply);
  }, [theme]);
  return <>{children}</>;
}

export function useResolvedDark() {
  const theme = useUiStore((s) => s.theme);
  return theme === 'dark' || (theme === 'system' && !!mq()?.matches);
}
