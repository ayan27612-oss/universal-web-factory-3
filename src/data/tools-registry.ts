export type Locale = 'en' | 'hi' | 'es' | 'de' | 'fr' | 'pt';
export type ToolId = 'merge' | 'split' | 'compress' | 'images';
export type TrustPage = 'about' | 'contact' | 'privacy' | 'terms';

export const LOCALES: { code: Locale; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'de', label: 'German', native: 'Deutsch' },
  { code: 'fr', label: 'French', native: 'Français' },
  { code: 'pt', label: 'Portuguese', native: 'Português' },
];

export const NON_EN: Locale[] = ['hi', 'es', 'de', 'fr', 'pt'];

export const TOOLS: { id: ToolId; slugs: Record<Locale, string>; glyph: string }[] = [
  {
    id: 'merge',
    glyph: '⧉',
    slugs: { en: 'merge-pdf', hi: 'merge-pdf', es: 'unir-pdf', de: 'pdf-zusammenfuegen', fr: 'fusionner-pdf', pt: 'juntar-pdf' },
  },
  {
    id: 'split',
    glyph: '✂',
    slugs: { en: 'split-pdf', hi: 'split-pdf', es: 'dividir-pdf', de: 'pdf-aufteilen', fr: 'diviser-pdf', pt: 'dividir-pdf' },
  },
  {
    id: 'compress',
    glyph: '◧',
    slugs: { en: 'compress-pdf', hi: 'compress-pdf', es: 'comprimir-pdf', de: 'pdf-komprimieren', fr: 'compresser-pdf', pt: 'comprimir-pdf' },
  },
  {
    id: 'images',
    glyph: '▣',
    slugs: { en: 'pdf-to-images', hi: 'pdf-to-images', es: 'pdf-a-imagenes', de: 'pdf-in-bilder', fr: 'pdf-en-images', pt: 'pdf-para-imagens' },
  },
];

export const TRUST_PAGES: TrustPage[] = ['about', 'contact', 'privacy', 'terms'];

export const toolById = (id: ToolId) => TOOLS.find((t) => t.id === id)!;

export function homePath(locale: Locale): string {
  return locale === 'en' ? '/' : `/${locale}/`;
}

export function toolPath(locale: Locale, id: ToolId): string {
  const slug = toolById(id).slugs[locale];
  return locale === 'en' ? `/${slug}` : `/${locale}/${slug}`;
}

export function trustPath(locale: Locale, page: TrustPage): string {
  return locale === 'en' ? `/${page}` : `/${locale}/${page}`;
}

export type RouteKind =
  | { kind: 'home' }
  | { kind: 'tool'; toolId: ToolId }
  | { kind: 'trust'; page: TrustPage };

export function pathFor(locale: Locale, route: RouteKind): string {
  if (route.kind === 'home') return homePath(locale);
  if (route.kind === 'tool') return toolPath(locale, route.toolId);
  return trustPath(locale, route.page);
}

/** Alternate-locale path for the same page — powers hreflang + the language switcher. */
export function alternates(route: RouteKind): Record<Locale, string> {
  const out = {} as Record<Locale, string>;
  for (const l of LOCALES) out[l.code] = pathFor(l.code, route);
  return out;
}
