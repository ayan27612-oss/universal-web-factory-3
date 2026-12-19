import { useState } from 'preact/hooks';

const EMAIL = 'ayan.careers.123@gmail.com';

export default function CopyEmail({
  label = 'Copy email address',
  copiedLabel = 'Email copied — paste it anywhere',
  variant = 'secondary',
}: { label?: string; copiedLabel?: string; variant?: 'primary' | 'secondary' | 'ghost' }) {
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

  const baseClasses = 'inline-flex min-h-10 items-center rounded-md px-4 text-sm font-medium transition';
  const variantClasses = {
    primary: 'btn btn-primary',
    secondary: 'btn btn-secondary',
    ghost: 'btn btn-ghost',
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      class={`${baseClasses} ${variantClasses[variant]}`}
      aria-label={copied ? copiedLabel : label}
    >
      {copied ? (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="mr-2" aria-hidden="true">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          {copiedLabel}
        </>
      ) : (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="mr-2" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          {label}
        </>
      )}
    </button>
  );
}