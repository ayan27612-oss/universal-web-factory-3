interface Option { code: string; label: string; href: string }

interface Props {
  label: string;
  current: string;
  options: Option[];
}

export default function LanguageSwitcher({ label, current, options }: Props) {
  return (
    <label class="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[#E3D9C4] bg-[#FFFDF8] py-1 pr-2 pl-2.5 sm:gap-2 sm:pl-3">
      <span class="sr-only">{label}</span>
      <span aria-hidden="true" class="shrink-0 text-sm">🌐</span>
      <select
        aria-label={label}
        className="min-h-9 max-w-[5.5rem] bg-transparent text-sm font-semibold text-[#211A13] outline-none sm:max-w-[9.5rem]"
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
