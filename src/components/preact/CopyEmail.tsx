import { useState } from 'preact/hooks';

const EMAIL = 'ayan.careers.123@gmail.com';

export default function CopyEmail({ label = 'Copy email address', copiedLabel = 'Email copied — paste it anywhere', dark = false }: { label?: string; copiedLabel?: string; dark?: boolean }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      class={
        dark
          ? 'inline-flex min-h-11 items-center rounded-full border border-(--color-ondeep)/40 px-6 text-sm font-bold text-(--color-ondeep) transition hover:bg-(--color-ondeep)/10'
          : 'inline-flex min-h-11 items-center rounded-full bg-(--color-ink) px-6 text-sm font-bold text-(--color-ondeep) transition hover:bg-(--color-accent-deep)'
      }
    >
      {copied ? copiedLabel : label}
    </button>
  );
}
