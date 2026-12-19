# Bulk Format Converter — Bespoke Design System

> **Generated from:** `specs/00-design-research-protocol.md` + `specs/01-niche-research.md`
> **Project Type:** `tool-website` — Zero-Click Start, utilitarian precision, dark-mode-first developer aesthetic

---

## 1. Niche & Audience Visual Strategy

**Target Vibe:** "Vercel/Linear/GitHub Dark" — crisp, technical, trustworthy, zero fluff.
**Emotional Signal:** **Competence + Privacy**. Every pixel says "this runs locally, it's fast, it respects you."
**Benchmark Inspiration:** Linear.app (dark precision), Vercel (developer utility), Squoosh (focused tool), GitHub (code-centric trust).

**Differentiation:** Most converters look like 2010 ad farms. We look like a modern devtool — monospace metrics, semantic color tokens, razor-sharp hierarchy.

---

## 2. Color System (Dark-First, Light-Supported)

### 2.1 Core Palette (OKLCH for perceptual uniformity)

| Token | Dark (Default) | Light | Purpose |
|-------|----------------|-------|---------|
| `--color-canvas` | `oklch(0.08 0 0)` | `oklch(0.98 0 0)` | Page background |
| `--color-surface` | `oklch(0.11 0 0)` | `oklch(1 0 0)` | Cards, panels, drop zone |
| `--color-surface-elevated` | `oklch(0.14 0 0)` | `oklch(0.96 0 0)` | Modals, dropdowns, tooltips |
| `--color-border` | `oklch(0.22 0 0)` | `oklch(0.88 0 0)` | Hairline borders, dividers |
| `--color-border-strong` | `oklch(0.3 0 0)` | `oklch(0.75 0 0)` | Focus rings, active states |
| `--color-ink` | `oklch(0.95 0 0)` | `oklch(0.12 0 0)` | Primary text |
| `--color-ink-muted` | `oklch(0.65 0 0)` | `oklch(0.45 0 0)` | Secondary text, labels, placeholders |
| `--color-ink-subtle` | `oklch(0.45 0 0)` | `oklch(0.6 0 0)` | Disabled, meta, timestamps |
| `--color-accent` | `oklch(0.62 0.22 265)` | `oklch(0.52 0.22 265)` | Primary actions, links, progress — **Electric Indigo** |
| `--color-accent-hover` | `oklch(0.7 0.24 265)` | `oklch(0.45 0.24 265)` | Hover/active accent |
| `--color-accent-soft` | `oklch(0.62 0.22 265 / 0.12)` | `oklch(0.52 0.22 265 / 0.12)` | Accent backgrounds, badges |
| `--color-success` | `oklch(0.65 0.18 145)` | `oklch(0.5 0.18 145)` | Success states, completed files |
| `--color-warning` | `oklch(0.75 0.18 85)` | `oklch(0.65 0.18 85)` | Warnings, partial support |
| `--color-error` | `oklch(0.6 0.22 25)` | `oklch(0.5 0.22 25)` | Errors, failed files |
| `--color-focus` | `oklch(0.62 0.22 265)` | `oklch(0.52 0.22 265)` | Focus-visible ring (matches accent) |

### 2.2 Semantic Aliases (Used in Components)

```css
/* Surfaces */
--bg-page: var(--color-canvas);
--bg-card: var(--color-surface);
--bg-elevated: var(--color-surface-elevated);

/* Borders */
--border-hairline: var(--color-border);
--border-input: var(--color-border);
--border-focus: var(--color-focus);

/* Text */
--text-primary: var(--color-ink);
--text-secondary: var(--color-ink-muted);
--text-muted: var(--color-ink-subtle);

/* Interactive */
--btn-primary-bg: var(--color-accent);
--btn-primary-hover: var(--color-accent-hover);
--btn-primary-text: var(--color-canvas);
--btn-secondary-bg: var(--color-surface-elevated);
--btn-secondary-hover: var(--color-border);
--btn-secondary-text: var(--color-ink);

/* Status */
--status-success: var(--color-success);
--status-warning: var(--color-warning);
--status-error: var(--color-error);
```

### 2.3 Theme Switching
- **Default:** Dark (matches developer audience expectation)
- **Toggle:** `localStorage` persisted, respects `prefers-color-scheme` on first visit
- **Implementation:** `data-theme="dark|light"` on `<html>`, CSS custom properties swap instantly

---

## 3. Typography Pairing

### 3.1 Font Stack (All `@fontsource`, self-hosted, CSP-clean)

| Role | Font | Package | Weights | Usage |
|------|------|---------|---------|-------|
| **Display / Headlines** | **Space Grotesk** | `@fontsource/space-grotesk` | 400, 500, 600, 700 | H1, H2, hero numbers, badge labels |
| **Body / UI** | **IBM Plex Sans** | `@fontsource/ibm-plex-sans` | 400, 500, 600 | All body text, buttons, inputs, labels |
| **Mono / Technical** | **JetBrains Mono** | `@fontsource/jetbrains-mono` | 400, 500, 600 | File names, sizes, code snippets, metrics, tabular numbers |

### 3.2 Type Scale (Fluid, Clamp-based)

```css
--text-xs: clamp(0.6875rem, 0.65rem + 0.19vw, 0.75rem);      /* 11-12px */
--text-sm: clamp(0.8125rem, 0.76rem + 0.26vw, 0.875rem);      /* 13-14px */
--text-base: clamp(0.9375rem, 0.87rem + 0.34vw, 1rem);        /* 15-16px */
--text-lg: clamp(1.0625rem, 0.97rem + 0.46vw, 1.125rem);      /* 17-18px */
--text-xl: clamp(1.25rem, 1.12rem + 0.65vw, 1.5rem);          /* 20-24px */
--text-2xl: clamp(1.5rem, 1.3rem + 1vw, 2rem);                /* 24-32px */
--text-3xl: clamp(2rem, 1.7rem + 1.5vw, 3rem);                /* 32-48px */
--text-4xl: clamp(2.5rem, 2rem + 2.5vw, 4rem);                /* 40-64px */
```

### 3.3 Font Feature Settings
- **JetBrains Mono:** `font-variant-numeric: tabular-nums;` on all numeric displays (file sizes, counts, progress %)
- **Space Grotesk:** `font-feature-settings: "cv02", "cv03", "cv04";` (technical alternates)
- **Line Heights:** `--leading-tight: 1.15`, `--leading-snug: 1.35`, `--leading-normal: 1.6`, `--leading-relaxed: 1.75`

---

## 4. Spacing & Layout Rhythm

### 4.1 Base Unit: `4px` (0.25rem)
All spacing, sizing, radii derive from multiples of 4px.

### 4.2 Spacing Scale
```css
--space-0: 0;
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
--space-24: 6rem;     /* 96px */
```

### 4.3 Layout Constraints
- **Max Content Width:** `--max-w-content: 72rem` (1152px) — generous for file tables
- **Max Narrow Width:** `--max-w-narrow: 48rem` (768px) — for guide/FAQ prose
- **Header Height:** `--header-h: 4rem` (64px) desktop, `3.5rem` (56px) mobile
- **Border Radius:** `--radius-sm: 4px`, `--radius-md: 8px`, `--radius-lg: 12px`, `--radius-full: 9999px`
- **Shadows:** `--shadow-sm: 0 1px 2px oklch(0 0 0 / 0.08)`, `--shadow-md: 0 4px 12px oklch(0 0 0 / 0.15)`, `--shadow-lg: 0 12px 32px oklch(0 0 0 / 0.25)`

---

## 5. Component Patterns (Tool-Website Specific)

### 5.1 Drop Zone (The Primary Interactive Surface)
- **States:** `idle` → `drag-active` (border accent, bg accent-soft) → `loading` (spinner) → `ready` (file list)
- **Size:** Min 280px height desktop, full-width mobile
- **Border:** 2px dashed `--border-input` → `--color-accent` on drag
- **Radius:** `--radius-lg` (12px)
- **Inner Padding:** `--space-8` (32px)

### 5.2 Format Selector (Grouped, Searchable)
- **Trigger:** Button with chevron, shows current format + category badge
- **Panel:** `--bg-elevated`, `--shadow-lg`, `--radius-md`, max-h-96, scroll
- **Groups:** Optgroup headers (Images, Documents, Data, Code, Audio, Video)
- **Items:** Radio-style, mono font for format codes, checkmark for selected
- **Search:** Inline filter input (monospace placeholder)

### 5.3 File Queue Table (Desktop) / Card List (Mobile)
| Column | Desktop | Mobile (Card) |
|--------|---------|---------------|
| Preview/Icon | 40px | Top left |
| Name (truncated) | Flex-1 | Primary line |
| Input Format | 80px (mono) | Meta line |
| Output Format | 80px (mono, editable per-file) | Meta line |
| Size | 100px (mono, tabular) | Meta line |
| Status | 100px (badge + progress) | Inline progress |
| Actions | 40px (remove) | Swipe/tap remove |

- **Row Hover:** `--bg-elevated`
- **Striped:** `nth-child(odd)` subtle `--border-hairline` top
- **Progress Bar:** 4px height, `--color-accent` fill, animated

### 5.4 Convert Button (Primary CTA)
- **Size:** `h-12 px-8` desktop, full-width `h-14` mobile
- **States:** `idle` (accent) → `loading` (spinner, disabled) → `success` (check, success green) → `ready` (download ZIP)
- **Min Touch Target:** 44×44px (exceeds on all sizes)

### 5.5 Preset Chips (Zero-Click Workflows)
- **Style:** `--btn-secondary-bg`, `--border-hairline`, `--radius-full`, `px-4 py-2`
- **Hover:** `--bg-elevated`, border `--color-accent`
- **Active:** `--color-accent-soft`, border `--color-accent`, text `--color-accent`
- **Icons:** 16px inline SVG (camera, file, code, etc.)

### 5.6 Toast / Notification
- **Position:** Bottom-right, stacked, `--shadow-lg`
- **Variants:** Info (accent), Success (green), Warning (amber), Error (red)
- **Auto-dismiss:** 5s (error: persistent with dismiss button)

---

## 6. Header & Footer Adaptation

### 6.1 Header (Non-Sticky, Minimal)
- **Height:** 64px desktop / 56px mobile
- **Content:** Logo (monospace "BFC"), Theme Toggle, GitHub Link (external)
- **Background:** `--bg-page` (transparent, no shadow)
- **Border Bottom:** 1px `--border-hairline`
- **Mobile:** Hamburger → drawer (theme, github, legal links)

### 6.2 Footer (Sticky to Content Bottom)
- **Background:** `--bg-card`, Border Top: 1px `--border-hairline`
- **Columns:**
  1. **Product:** Link to converter (/), Supported Formats, Changelog
  2. **Company:** About, Contact, GitHub, Twitter
  3. **Legal:** Privacy, Terms, License (MIT for WASM libs)
  4. **Credit:** `"Built by Ayan"` + `mailto:ayan.careers.123@gmail.com` (whitespace-nowrap)
- **Mobile:** Accordion sections

---

## 7. Motion & Micro-Interactions

| Interaction | Duration | Easing | Notes |
|-------------|----------|--------|-------|
| Button press | 80ms | `cubic-bezier(0.2, 0, 0, 1)` | Scale 0.98 |
| Dropdown open | 120ms | `cubic-bezier(0.2, 0, 0, 1)` | Fade + slide 4px |
| Drag enter | 60ms | `ease-out` | Border color + bg shift |
| File add (stagger) | 80ms/row | `cubic-bezier(0.2, 0, 0, 1)` | Slide up + fade |
| Progress bar | 150ms | `linear` | Per-frame update |
| Toast enter/exit | 200ms | `cubic-bezier(0.2, 0, 0, 1)` | Slide from right |
| Theme toggle | 150ms | `cubic-bezier(0.2, 0, 0, 1)` | Cross-fade colors |

**Reduced Motion:** Respect `prefers-reduced-motion` — disable all non-essential animation.

---

## 8. Responsive Breakpoints (Tailwind Defaults + Custom)

```css
--bp-sm: 640px;   /* Mobile landscape */
--bp-md: 768px;   /* Tablet */
--bp-lg: 1024px;  /* Desktop */
--bp-xl: 1280px;  /* Wide */
--bp-2xl: 1536px; /* Ultra-wide */
```

**Verification Targets:** 375px, 768px, 1440px — zero horizontal overflow.

---

## 9. Accessibility Checklist (Non-Negotiable)

- [ ] WCAG AA contrast on all text/UI (verified via `verify-gate.mjs`)
- [ ] Focus-visible rings on all interactive elements (2px solid `--color-focus`, offset 2px)
- [ ] Semantic HTML: `<header>`, `<main>`, `<footer>`, single `<h1>`, logical heading hierarchy
- [ ] ARIA labels on icon-only buttons, drag-drop zone, format selector
- [ ] `role="status"` + `aria-live="polite"` for conversion progress
- [ ] Keyboard navigable: Tab order logical, Escape closes dropdowns/modals
- [ ] Touch targets ≥ 44×44px (verified)
- [ ] `whitespace-nowrap` on email addresses
- [ ] No `break-all` anywhere

---

## 10. Implementation Token Map (Tailwind Config)

```js
// tailwind.config.mjs
export default {
  darkMode: 'class',
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--color-canvas)',
        surface: 'var(--color-surface)',
        'surface-elevated': 'var(--color-surface-elevated)',
        border: 'var(--color-border)',
        'border-strong': 'var(--color-border-strong)',
        ink: 'var(--color-ink)',
        'ink-muted': 'var(--color-ink-muted)',
        'ink-subtle': 'var(--color-ink-subtle)',
        accent: 'var(--color-accent)',
        'accent-hover': 'var(--color-accent-hover)',
        'accent-soft': 'var(--color-accent-soft)',
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        error: 'var(--color-error)',
        focus: 'var(--color-focus)',
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        body: ['IBM Plex Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        xs: ['var(--text-xs)', { lineHeight: 'var(--leading-normal)' }],
        sm: ['var(--text-sm)', { lineHeight: 'var(--leading-normal)' }],
        base: ['var(--text-base)', { lineHeight: 'var(--leading-relaxed)' }],
        lg: ['var(--text-lg)', { lineHeight: 'var(--leading-relaxed)' }],
        xl: ['var(--text-xl)', { lineHeight: 'var(--leading-snug)' }],
        '2xl': ['var(--text-2xl)', { lineHeight: 'var(--leading-tight)' }],
        '3xl': ['var(--text-3xl)', { lineHeight: 'var(--leading-tight)' }],
        '4xl': ['var(--text-4xl)', { lineHeight: 'var(--leading-tight)' }],
      },
      spacing: {
        0: 'var(--space-0)',
        1: 'var(--space-1)',
        2: 'var(--space-2)',
        3: 'var(--space-3)',
        4: 'var(--space-4)',
        5: 'var(--space-5)',
        6: 'var(--space-6)',
        8: 'var(--space-8)',
        10: 'var(--space-10)',
        12: 'var(--space-12)',
        16: 'var(--space-16)',
        20: 'var(--space-20)',
        24: 'var(--space-24)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        full: 'var(--radius-full)',
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
      },
      maxWidth: {
        content: 'var(--max-w-content)',
        narrow: 'var(--max-w-narrow)',
      },
      transitionDuration: {
        fast: '80ms',
        normal: '120ms',
        slow: '200ms',
      },
      transitionTimingFunction: {
        standard: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [],
};
```

---

## 11. CSS Custom Properties Root (Global CSS)

```css
:root,
[data-theme="dark"] {
  --color-canvas: oklch(0.08 0 0);
  --color-surface: oklch(0.11 0 0);
  --color-surface-elevated: oklch(0.14 0 0);
  --color-border: oklch(0.22 0 0);
  --color-border-strong: oklch(0.3 0 0);
  --color-ink: oklch(0.95 0 0);
  --color-ink-muted: oklch(0.65 0 0);
  --color-ink-subtle: oklch(0.45 0 0);
  --color-accent: oklch(0.62 0.22 265);
  --color-accent-hover: oklch(0.7 0.24 265);
  --color-accent-soft: oklch(0.62 0.22 265 / 0.12);
  --color-success: oklch(0.65 0.18 145);
  --color-warning: oklch(0.75 0.18 85);
  --color-error: oklch(0.6 0.22 25);
  --color-focus: oklch(0.62 0.22 265);

  --bg-page: var(--color-canvas);
  --bg-card: var(--color-surface);
  --bg-elevated: var(--color-surface-elevated);
  --border-hairline: var(--color-border);
  --border-input: var(--color-border);
  --border-focus: var(--color-focus);
  --text-primary: var(--color-ink);
  --text-secondary: var(--color-ink-muted);
  --text-muted: var(--color-ink-subtle);
  --btn-primary-bg: var(--color-accent);
  --btn-primary-hover: var(--color-accent-hover);
  --btn-primary-text: var(--color-canvas);
  --btn-secondary-bg: var(--color-surface-elevated);
  --btn-secondary-hover: var(--color-border);
  --btn-secondary-text: var(--color-ink);
  --status-success: var(--color-success);
  --status-warning: var(--color-warning);
  --status-error: var(--color-error);

  --text-xs: clamp(0.6875rem, 0.65rem + 0.19vw, 0.75rem);
  --text-sm: clamp(0.8125rem, 0.76rem + 0.26vw, 0.875rem);
  --text-base: clamp(0.9375rem, 0.87rem + 0.34vw, 1rem);
  --text-lg: clamp(1.0625rem, 0.97rem + 0.46vw, 1.125rem);
  --text-xl: clamp(1.25rem, 1.12rem + 0.65vw, 1.5rem);
  --text-2xl: clamp(1.5rem, 1.3rem + 1vw, 2rem);
  --text-3xl: clamp(2rem, 1.7rem + 1.5vw, 3rem);
  --text-4xl: clamp(2.5rem, 2rem + 2.5vw, 4rem);
  --leading-tight: 1.15;
  --leading-snug: 1.35;
  --leading-normal: 1.6;
  --leading-relaxed: 1.75;
  --space-0: 0;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-20: 5rem;
  --space-24: 6rem;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;
  --shadow-sm: 0 1px 2px oklch(0 0 0 / 0.08);
  --shadow-md: 0 4px 12px oklch(0 0 0 / 0.15);
  --shadow-lg: 0 12px 32px oklch(0 0 0 / 0.25);
  --max-w-content: 72rem;
  --max-w-narrow: 48rem;
  --header-h: 4rem;
}

[data-theme="light"] {
  --color-canvas: oklch(0.98 0 0);
  --color-surface: oklch(1 0 0);
  --color-surface-elevated: oklch(0.96 0 0);
  --color-border: oklch(0.88 0 0);
  --color-border-strong: oklch(0.75 0 0);
  --color-ink: oklch(0.12 0 0);
  --color-ink-muted: oklch(0.45 0 0);
  --color-ink-subtle: oklch(0.6 0 0);
  --color-accent: oklch(0.52 0.22 265);
  --color-accent-hover: oklch(0.45 0.24 265);
  --color-accent-soft: oklch(0.52 0.22 265 / 0.12);
  --color-success: oklch(0.5 0.18 145);
  --color-warning: oklch(0.65 0.18 85);
  --color-error: oklch(0.5 0.22 25);
  --color-focus: oklch(0.52 0.22 265);

  /* Semantic aliases auto-update via var() references above */
}
```

---

## 12. Design System Validation Checklist

- [ ] All colors pass WCAG AA in both themes (automated in verify-gate)
- [ ] Font packages installed: `@fontsource/space-grotesk`, `@fontsource/ibm-plex-sans`, `@fontsource/jetbrains-mono`
- [ ] Tailwind config matches this spec exactly
- [ ] Global CSS imports fonts + defines all custom properties
- [ ] Components use semantic tokens only (no hardcoded colors)
- [ ] Theme toggle persists + respects system preference
- [ ] Reduced motion respected globally