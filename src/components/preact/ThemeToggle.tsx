import { useState } from 'preact/hooks';

interface Props {
  label: string;
}

const KEY = 'welovepdf:theme-v1';

export default function ThemeToggle({ label }: Props) {
  const [theme, setTheme] = useState<string>(() => {
    try {
      return document.documentElement.dataset.theme || 'light';
    } catch {
      return 'light';
    }
  });

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // storage unavailable — theme still applies for this session
    }
    setTheme(next);
  }

  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      class="inline-flex min-h-11 w-11 shrink-0 items-center justify-center rounded-full border border-(--color-line) bg-(--color-sheet) text-lg text-(--color-ink) transition hover:border-(--color-accent)"
    >
      <span aria-hidden="true" class="flex">
        {isDark ? (
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        ) : (
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" /></svg>
        )}
      </span>
    </button>
  );
}
