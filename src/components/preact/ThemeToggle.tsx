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
      <span aria-hidden="true">{isDark ? '☀️' : '🌙'}</span>
    </button>
  );
}
