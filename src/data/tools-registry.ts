export type Locale = 'en' | 'hi' | 'es' | 'de' | 'fr' | 'pt';
export type ToolId =
  | 'merge' | 'split' | 'compress' | 'images'
  | 'imagestopdf' | 'extracttext' | 'texttopdf'
  | 'organizepages' | 'rotatepages' | 'croppages'
  | 'signpdf' | 'watermarkpdf' | 'pagenumbers'
  | 'pdfmetadata' | 'grayscalepdf' | 'pdfinspector';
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
  {
    id: 'imagestopdf',
    glyph: '▦',
    slugs: { en: 'images-to-pdf', hi: 'images-to-pdf', es: 'imagenes-a-pdf', de: 'bilder-in-pdf', fr: 'images-en-pdf', pt: 'imagens-para-pdf' },
  },
  {
    id: 'extracttext',
    glyph: '¶',
    slugs: { en: 'extract-text-from-pdf', hi: 'extract-text-from-pdf', es: 'extraer-texto-pdf', de: 'text-aus-pdf', fr: 'extraire-texte-pdf', pt: 'extrair-texto-pdf' },
  },
  {
    id: 'texttopdf',
    glyph: '✎',
    slugs: { en: 'markdown-to-pdf', hi: 'markdown-to-pdf', es: 'markdown-a-pdf', de: 'markdown-in-pdf', fr: 'markdown-en-pdf', pt: 'markdown-para-pdf' },
  },
  {
    id: 'organizepages',
    glyph: '⇅',
    slugs: { en: 'organize-pdf-pages', hi: 'organize-pdf-pages', es: 'organizar-paginas-pdf', de: 'pdf-seiten-organisieren', fr: 'organiser-pages-pdf', pt: 'organizar-paginas-pdf' },
  },
  {
    id: 'rotatepages',
    glyph: '↻',
    slugs: { en: 'rotate-pdf-pages', hi: 'rotate-pdf-pages', es: 'girar-paginas-pdf', de: 'pdf-seiten-drehen', fr: 'pivoter-pages-pdf', pt: 'girar-paginas-pdf' },
  },
  {
    id: 'croppages',
    glyph: '⛶',
    slugs: { en: 'crop-pdf-pages', hi: 'crop-pdf-pages', es: 'recortar-paginas-pdf', de: 'pdf-seiten-zuschneiden', fr: 'recadrer-pages-pdf', pt: 'cortar-paginas-pdf' },
  },
  {
    id: 'signpdf',
    glyph: '✍',
    slugs: { en: 'sign-pdf', hi: 'sign-pdf', es: 'firmar-pdf', de: 'pdf-signieren', fr: 'signer-pdf', pt: 'assinar-pdf' },
  },
  {
    id: 'watermarkpdf',
    glyph: '◍',
    slugs: { en: 'add-watermark-pdf', hi: 'add-watermark-pdf', es: 'marca-agua-pdf', de: 'wasserzeichen-pdf', fr: 'filigrane-pdf', pt: 'marca-dagua-pdf' },
  },
  {
    id: 'pagenumbers',
    glyph: '#',
    slugs: { en: 'add-page-numbers-pdf', hi: 'add-page-numbers-pdf', es: 'numeros-pagina-pdf', de: 'seitenzahlen-pdf', fr: 'numeros-de-page-pdf', pt: 'numeros-pagina-pdf' },
  },
  {
    id: 'pdfmetadata',
    glyph: 'ℹ',
    slugs: { en: 'pdf-metadata-editor', hi: 'pdf-metadata-editor', es: 'editar-metadatos-pdf', de: 'pdf-metadaten-bearbeiten', fr: 'editer-metadonnees-pdf', pt: 'editar-metadados-pdf' },
  },
  {
    id: 'grayscalepdf',
    glyph: '◐',
    slugs: { en: 'grayscale-pdf', hi: 'grayscale-pdf', es: 'pdf-gris', de: 'pdf-graustufen', fr: 'pdf-niveaux-gris', pt: 'pdf-cinza' },
  },
  {
    id: 'pdfinspector',
    glyph: '⌕',
    slugs: { en: 'pdf-inspector', hi: 'pdf-inspector', es: 'inspector-pdf', de: 'pdf-inspektor', fr: 'inspecteur-pdf', pt: 'inspetor-pdf' },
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
