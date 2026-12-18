import { useState } from 'preact/hooks';

interface Props {
  label?: string;
  copiedLabel?: string;
}

export default function CopyEmail({ label = 'Copy email address', copiedLabel = 'Email copied ✓' }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText('ayan.careers.123@gmail.com');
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
      class="inline-flex min-h-11 items-center rounded-full bg-(--color-inkbg) px-6 text-sm font-semibold text-(--color-onink) transition hover:bg-(--color-accent-deep)"
      aria-live="polite"
    >
      {copied ? copiedLabel : label}
    </button>
  );
}
