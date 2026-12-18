interface Option { code: string; label: string; href: string }

interface Props {
  label: string;
  current: string;
  options: Option[];
}

export default function LanguageSwitcher({ label, current, options }: Props) {
  return (
    <label class="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-(--color-line) bg-(--color-sheet) py-1 pr-2 pl-2.5 sm:gap-2 sm:pl-3">
      <span class="sr-only">{label}</span>
      <span aria-hidden="true" class="hidden shrink-0 min-[420px]:block">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14.5 14.5 0 0 1 0 18" /><path d="M12 3a14.5 14.5 0 0 0 0 18" /></svg>
      </span>
      <select
        aria-label={label}
        className="min-h-9 max-w-[4.5rem] bg-transparent text-sm font-semibold text-(--color-ink) outline-none sm:max-w-[9.5rem]"
        value={current}
        onChange={(e) => {
          const href = e.currentTarget.value;
          if (href) window.location.href = href;
        }}
      >
        {options.map((o) => (
          <option key={o.code} value={o.href} selected={o.href === current}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
