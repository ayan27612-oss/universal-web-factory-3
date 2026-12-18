import { useMemo, useState } from 'preact/hooks';

const EMAIL = 'ayan.careers.123@gmail.com';

type ProjectType = 'landing' | 'business' | 'webapp';

const TYPES: Record<ProjectType, { label: string; short: string; low: number; high: number; daysLow: number; daysHigh: number; blurb: string }> = {
  landing: { label: 'Landing page', short: 'Landing page', low: 9999, high: 19999, daysLow: 5, daysHigh: 7, blurb: 'One sharp page: offer, proof, FAQ, enquiry CTA.' },
  business: { label: 'Business website', short: 'Business website', low: 24999, high: 49999, daysLow: 10, daysHigh: 18, blurb: 'Home + services + about + contact, built to rank and convert.' },
  webapp: { label: 'Web app / tool', short: 'Web app / tool', low: 39999, high: 99999, daysLow: 14, daysHigh: 30, blurb: 'A working interactive tool or dashboard, like the PDF suite.' },
};

const ADDONS = [
  { id: 'booking', label: 'Online booking / enquiry form', price: 4999, days: 2 },
  { id: 'shop', label: 'Keep-it-simple shop / payments', price: 9999, days: 4 },
  { id: 'copy', label: 'I write your page copy with you', price: 3999, days: 2 },
  { id: 'logo', label: 'Logo & brand basics refresh', price: 5999, days: 3 },
  { id: 'seo', label: 'Local SEO setup (Google profile + meta)', price: 4999, days: 2 },
  { id: 'care', label: '30 days of launch support included', price: 0, days: 0 },
] as const;

type AddonId = (typeof ADDONS)[number]['id'];

function inr(n: number): string {
  return '₹' + n.toLocaleString('en-IN');
}

export default function Estimator() {
  const [type, setType] = useState<ProjectType>('landing');
  const [speed, setSpeed] = useState<'steady' | 'priority'>('steady');
  const [selected, setSelected] = useState<AddonId[]>(['care']);

  const base = TYPES[type];
  const addons = ADDONS.filter((a) => selected.includes(a.id));

  const { low, high, daysLow, daysHigh } = useMemo(() => {
    const add = addons.reduce((s, a) => s + a.price, 0);
    const addDays = addons.reduce((s, a) => s + a.days, 0);
    const mult = speed === 'priority' ? 1.25 : 1;
    return {
      low: Math.round(((base.low + add) * mult) / 100) * 100,
      high: Math.round(((base.high + add) * mult) / 100) * 100,
      daysLow: base.daysLow + addDays,
      daysHigh: base.daysHigh + addDays,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, speed, selected.join(',')]);

  function toggle(id: AddonId) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const addonList = addons.filter((a) => a.price > 0).map((a) => a.label).join(', ') || 'none';
  const subject = encodeURIComponent(`New project enquiry — ${base.short}`);
  const body = encodeURIComponent(
    [
      `Hi Ayan,`,
      ``,
      `I'd like to build: ${base.label}`,
      `Extras I'm interested in: ${addonList}`,
      `Timeline preference: ${speed === 'priority' ? 'Priority (faster)' : 'Steady'}`,
      `Your estimator suggested: ${inr(low)} – ${inr(high)} · ${daysLow}–${daysHigh} days`,
      ``,
      `About my project (what it is, who it's for, any links you like):`,
      ``,
      `Thanks!`,
    ].join('\n'),
  );
  const mailto = `mailto:${EMAIL}?subject=${subject}&body=${body}`;

  const preset = (t: ProjectType) => setType(t);
  const pill = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold transition ${
      active ? 'bg-(--color-ink) text-(--color-ondeep)' : 'bg-(--color-sheet) text-(--color-ink) border border-(--color-line) hover:border-(--color-ink)'
    }`;

  return (
    <div class="rounded-3xl border border-(--color-line) bg-(--color-sheet) p-5 sm:p-8" aria-label="Project cost and timeline estimator">
      <p class="text-xs font-extrabold tracking-widest text-(--color-accent-text) uppercase">Try it — no email needed to look</p>
      <h3 class="mt-1 font-display text-2xl font-bold">What will your website cost?</h3>
      <p class="mt-1 max-w-xl text-sm text-(--color-ink-soft)">
        Pick a project type and any extras. You get an honest starting range — the final quote comes after a short call, in writing, before any payment.
      </p>

      <div class="mt-6">
        <p class="text-sm font-bold" id="est-type-label">1 · What are we building?</p>
        <div class="mt-3 flex flex-wrap gap-2" role="group" aria-labelledby="est-type-label">
          {(Object.keys(TYPES) as ProjectType[]).map((t) => (
            <button key={t} type="button" onClick={() => preset(t)} aria-pressed={type === t} class={pill(type === t)}>
              {TYPES[t].label}
            </button>
          ))}
        </div>
        <p class="mt-2 text-sm text-(--color-ink-soft)" aria-live="polite">{base.blurb}</p>
      </div>

      <div class="mt-6">
        <p class="text-sm font-bold" id="est-speed-label">2 · How fast do you need it?</p>
        <div class="mt-3 flex flex-wrap gap-2" role="group" aria-labelledby="est-speed-label">
          <button type="button" onClick={() => setSpeed('steady')} aria-pressed={speed === 'steady'} class={pill(speed === 'steady')}>Steady — best price</button>
          <button type="button" onClick={() => setSpeed('priority')} aria-pressed={speed === 'priority'} class={pill(speed === 'priority')}>Priority — you jump the queue (+25%)</button>
        </div>
      </div>

      <div class="mt-6">
        <p class="text-sm font-bold" id="est-addons-label">3 · Add anything you need</p>
        <div class="mt-3 grid gap-2 sm:grid-cols-2" role="group" aria-labelledby="est-addons-label">
          {ADDONS.map((a) => {
            const on = selected.includes(a.id);
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => toggle(a.id)}
                aria-pressed={on}
                class={`flex min-h-11 items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${
                  on ? 'border-(--color-ink) bg-(--color-paper)' : 'border-(--color-line) bg-(--color-sheet) hover:border-(--color-ink-soft)'
                }`}
              >
                <span class="min-w-0">{a.label}</span>
                <span class="tnum shrink-0 font-mono text-xs font-bold text-(--color-accent-text)">{a.price === 0 ? 'INCLUDED' : `+${inr(a.price)}`}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div class="mt-8 rounded-2xl bg-(--color-deep) p-5 text-(--color-ink) sm:p-6">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div class="min-w-0">
            <p class="text-xs font-extrabold tracking-widest text-(--color-mute-deep) uppercase">Estimated starting range</p>
            <p class="tnum mt-1 font-display text-3xl font-bold text-(--color-accent) sm:text-4xl" aria-live="polite">
              {inr(low)} – {inr(high)}
            </p>
            <p class="tnum mt-1 text-sm text-(--color-mute-deep)" aria-live="polite">
              Likely live in {daysLow}–{daysHigh} days · {base.short}
              {speed === 'priority' ? ' · priority' : ''}
            </p>
          </div>
          <a
            href={mailto}
            class="inline-flex min-h-11 items-center rounded-full bg-(--color-accent) px-6 text-sm font-bold text-(--color-ondeep) transition hover:bg-(--color-ink)"
          >
            Email this enquiry to Ayan
          </a>
        </div>
        <p class="mt-3 text-xs leading-relaxed text-(--color-mute-deep)">
          This opens your own email app with the details already filled in — nothing is sent until you press send. Prefer to write your own words? Email{' '}
          <span class="whitespace-nowrap font-semibold text-(--color-ink)">{EMAIL}</span> and mention the range above.
        </p>
      </div>
    </div>
  );
}
