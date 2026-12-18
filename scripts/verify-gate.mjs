#!/usr/bin/env node
/**
 * Universal Web-Factory 3.0 — IMMUTABLE ADAPTIVE GATEKEEPER
 * DO NOT weaken or bypass checks. Exits 0 ONLY when ALL checks PASS.
 * Usage: node scripts/verify-gate.mjs [route]   (e.g., "/" or "/json-formatter")
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const manifestPath = 'specs/00-project-manifest.json';
if (!fs.existsSync(manifestPath)) {
  console.error('FAIL: Missing specs/00-project-manifest.json. Run /build first.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const rawRoute = process.argv[2] || manifest.primaryRoute || '/';
const targetRoute = rawRoute.startsWith('/') ? rawRoute : `/${rawRoute}`;
const cleanSlug = targetRoute.replace(/^\/|\/$/g, '');
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` — ${detail}` : ''}`);
};

const readIfExists = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '');
const resolveDistHtml = (route) => {
  const norm = route.replace(/^\/|\/$/g, '');
  const candidates = norm
    ? [`dist/${norm}/index.html`, `dist/${norm}.html`]
    : ['dist/index.html'];
  for (const c of candidates) {
    if (fs.existsSync(c)) return { path: c, html: fs.readFileSync(c, 'utf8') };
  }
  return { path: candidates[0], html: '' };
};

const stripTags = (html) => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

// 1. Project Setup, Research Artifacts, Security Headers & Founder Asset
check('Project manifest initialized with projectName & projectType',
  manifest.status === 'ACTIVE' && Boolean(manifest.projectName) && ['tool-website', 'website', 'landing-page'].includes(manifest.projectType),
  `${manifest.projectName || 'unset'} (${manifest.projectType || 'unset'})`);

check('Niche UI/UX Design System researched & saved (specs/01-design-system.md)',
  fs.existsSync('specs/01-design-system.md') && readIfExists('specs/01-design-system.md').length > 300);

const headersText = readIfExists('public/_headers');
check('Security headers in public/_headers (CSP, X-Frame-Options, nosniff)',
  headersText.includes('Content-Security-Policy') &&
  headersText.includes('X-Frame-Options') &&
  headersText.includes('X-Content-Type-Options'));

check('Founder photo exists in public/images/',
  fs.existsSync('public/images/founder-ayan.webp') ||
  (fs.existsSync('public/images') && fs.readdirSync('public/images').some((f) => f.startsWith('founder-ayan.'))));

// Scan src/ for forbidden patterns
const walk = (dir, out = []) => {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx|js|jsx|astro|css)$/.test(entry.name)) out.push(full);
  }
  return out;
};
const srcFiles = walk('src');
const forbiddenHits = [];
for (const file of srcFiles) {
  const txt = fs.readFileSync(file, 'utf8');
  if (/\beval\s*\(/.test(txt)) forbiddenHits.push(`${file}: eval()`);
  if (/new\s+Function\s*\(/.test(txt)) forbiddenHits.push(`${file}: new Function()`);
  if (/dangerouslySetInnerHTML/.test(txt)) forbiddenHits.push(`${file}: dangerouslySetInnerHTML`);
  if (/break-all/.test(txt)) forbiddenHits.push(`${file}: break-all`);
}
check('Zero forbidden security/CSS patterns in src/', forbiddenHits.length === 0, forbiddenHits.join('; '));

if (manifest.projectType === 'tool-website') {
  check('[Tool-Website] ErrorBoundary exists for interactive islands',
    srcFiles.some((f) => f.toLowerCase().includes('errorboundary')));
}

// 2. Built HTML, Mandatory Trust/Legal Pages & Technical SEO
const targetBuilt = resolveDistHtml(targetRoute);
check(`Built target HTML exists (${targetBuilt.path})`, targetBuilt.html.length > 500);

const minWords = manifest.projectType === 'landing-page' ? 250 : 350;
const wordCount = stripTags(targetBuilt.html).split(' ').filter(Boolean).length;
check(`Target page static HTML has >= ${minWords} words`, wordCount >= minWords, `${wordCount} words`);

check('SEO meta tags present (title, description, canonical, og:title)',
  /<title>[^<]+<\/title>/i.test(targetBuilt.html) &&
  /name="description"/i.test(targetBuilt.html) &&
  /rel="canonical"/i.test(targetBuilt.html) &&
  /property="og:title"/i.test(targetBuilt.html));

check('JSON-LD structured data present (Organization & Person)',
  targetBuilt.html.includes('application/ld+json') &&
  targetBuilt.html.includes('Organization') &&
  targetBuilt.html.includes('Person'));

check('Sitemap & robots.txt generated in dist/',
  (fs.existsSync('dist/sitemap-index.xml') || fs.existsSync('dist/sitemap.xml')) &&
  fs.existsSync('dist/robots.txt'));

// Mandatory 4 Trust & Legal Pages
const aboutBuilt = resolveDistHtml('/about');
check('Mandatory /about page includes Ayan, Founder & Developer, photo & email',
  aboutBuilt.html.length > 300 &&
  /Ayan/i.test(aboutBuilt.html) &&
  /Founder/i.test(aboutBuilt.html) &&
  /ayan\.careers\.123@gmail\.com/i.test(aboutBuilt.html) &&
  /founder-ayan\./i.test(aboutBuilt.html));

const contactBuilt = resolveDistHtml('/contact');
check('Mandatory /contact page exists with ayan.careers.123@gmail.com',
  contactBuilt.html.length > 300 &&
  /ayan\.careers\.123@gmail\.com/i.test(contactBuilt.html));

const privacyBuilt = resolveDistHtml('/privacy');
check('Mandatory /privacy page exists with data/privacy disclosure & contact email',
  privacyBuilt.html.length > 300 &&
  /privacy/i.test(privacyBuilt.html) &&
  /ayan\.careers\.123@gmail\.com/i.test(privacyBuilt.html));

const termsBuilt = resolveDistHtml('/terms');
check('Mandatory /terms page exists with Limitation of Liability',
  termsBuilt.html.length > 300 &&
  /liability/i.test(termsBuilt.html) &&
  /terms/i.test(termsBuilt.html));

// 3. Real Headless Browser Audit (375px, 768px, 1440px)
const PORT = 4399;
const BASE = `http://127.0.0.1:${PORT}`;
const waitForServer = async (url, timeoutMs = 20000) => {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
};
let previewProc = null;
let browser = null;
try {
  previewProc = spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', String(PORT)], { stdio: 'ignore', detached: false });
  const ready = await waitForServer(`${BASE}${targetRoute}`);
  check('Local preview server booted for browser audit', ready);
  if (!ready) throw new Error('Preview server failed to respond');
  const pw = await import('playwright');
  const launchOpts = { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'] };
  const sysChrome = ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
  try {
    browser = await pw.chromium.launch(launchOpts);
  } catch {
    if (sysChrome) browser = await pw.chromium.launch({ ...launchOpts, executablePath: sysChrome });
    else throw new Error('Playwright Chromium could not launch');
  }
  const viewports = [
    { label: 'Mobile-375', width: 375, height: 812 },
    { label: 'Tablet-768', width: 768, height: 1024 },
    { label: 'Desktop-1440', width: 1440, height: 900 },
  ];
  const isToolRoute = manifest.projectType === 'tool-website' && (targetRoute === '/' || (manifest.tools || []).some((t) => t.route === targetRoute || t.slug === cleanSlug));
  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    const consoleErrors = [];
    const unexpectedOutbound = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('request', (req) => {
      const u = req.url();
      if (u.startsWith('http') && !u.startsWith(BASE)) {
        const allowedFont = /fonts\.(googleapis|gstatic)\.com/i.test(u);
        if (manifest.localFirst || !allowedFont) unexpectedOutbound.push(u);
      }
    });
    await page.goto(`${BASE}${targetRoute}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(450);
    const metrics = await page.evaluate((brandName) => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
      const header = document.querySelector('header');
      const headerRect = header ? header.getBoundingClientRect() : null;
      const headerText = header ? header.innerText : '';
      const footer = document.querySelector('footer');
      const footerLinks = footer ? Array.from(footer.querySelectorAll('a')).map((a) => a.getAttribute('href') || '') : [];
      const h1 = document.querySelector('h1');
      const text = document.body.innerText || '';
      const imgs = Array.from(document.querySelectorAll('img'));
      const brokenImgs = imgs.filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.getAttribute('src'));
      let overlapCount = 0;
      document.querySelectorAll('[data-input-group], .input-group, .fp-input-group').forEach((grp) => {
        const prefix = grp.querySelector('[data-input-prefix], .input-prefix, .fp-input-prefix');
        const input = grp.querySelector('input, textarea, select');
        if (prefix && input) {
          const pr = prefix.getBoundingClientRect();
          const ir = input.getBoundingClientRect();
          if (pr.right > ir.left + 2) overlapCount++;
        }
      });
      const interactiveEls = Array.from(document.querySelectorAll('main input, main textarea, main select, main button')).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 16 && r.height > 16;
      }).length;
      return {
        overflow,
        headerHeight: headerRect ? Math.round(headerRect.height) : 0,
        hasBrand: brandName ? new RegExp(brandName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(headerText) : headerText.trim().length > 0,
        hasH1: Boolean(h1 && h1.innerText.trim().length > 0),
        hasFooterTrustLinks: ['/about', '/contact', '/privacy', '/terms'].every((p) => footerLinks.some((href) => href.includes(p))),
        brokenImgs,
        overlapCount,
        interactiveEls,
        hasDummyAd: /ad space reserved/i.test(text),
        hasComingSoon: /coming soon/i.test(text),
      };
    }, manifest.projectName || '');
    check(`[${vp.label}] Zero horizontal overflow`, !metrics.overflow);
    check(`[${vp.label}] Header visible (<= 88px) with brand name`,
      metrics.headerHeight > 0 && metrics.headerHeight <= 88 && metrics.hasBrand,
      `h=${metrics.headerHeight}px`);
    check(`[${vp.label}] Visible H1 & footer links to About/Contact/Privacy/Terms`,
      metrics.hasH1 && metrics.hasFooterTrustLinks);
    check(`[${vp.label}] Zero broken images`, metrics.brokenImgs.length === 0, metrics.brokenImgs.join(', '));
    check(`[${vp.label}] Zero input/prefix overlap`, metrics.overlapCount === 0);
    check(`[${vp.label}] Zero dummy ad boxes or Coming Soon clutter`, !metrics.hasDummyAd && !metrics.hasComingSoon);
    check(`[${vp.label}] Zero console/page errors`, consoleErrors.length === 0, consoleErrors.join(' | '));

    if (manifest.localFirst) {
      check(`[${vp.label}] Local-First zero outbound requests`, unexpectedOutbound.length === 0, unexpectedOutbound.join(', '));
    }

    if (isToolRoute) {
      check(`[${vp.label}] Tool page has interactive controls visible`, metrics.interactiveEls >= 1, `controls=${metrics.interactiveEls}`);
    }

    // Dedicated /about & /contact visual verification on Mobile-375
    if (vp.label === 'Mobile-375') {
      await page.goto(`${BASE}/about`, { waitUntil: 'networkidle' });
      const aboutAudit = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        const avatar = Array.from(document.querySelectorAll('img')).find((i) => /founder-ayan\./i.test(i.getAttribute('src') || ''));
        const avatarLoaded = Boolean(avatar && avatar.complete && avatar.naturalWidth > 0);
        const emailEl = Array.from(document.querySelectorAll('a, span, p')).find((n) => /ayan\.careers\.123@gmail\.com/i.test(n.textContent || ''));
        const emailClean = Boolean(emailEl && getComputedStyle(emailEl).wordBreak !== 'break-all');
        return { overflow, avatarLoaded, emailClean };
      });
      check('[/about Mobile-375] Founder photo loads, email clean, zero overflow',
        !aboutAudit.overflow && aboutAudit.avatarLoaded && aboutAudit.emailClean,
        `overflow=${aboutAudit.overflow} avatar=${aboutAudit.avatarLoaded} email=${aboutAudit.emailClean}`);

      await page.goto(`${BASE}/contact`, { waitUntil: 'networkidle' });
      const contactOk = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        const hasEmail = /ayan\.careers\.123@gmail\.com/i.test(document.body.innerText || '');
        return !overflow && hasEmail;
      });
      check('[/contact Mobile-375] Email visible & zero overflow', contactOk);
    }

    await context.close();
  }
} catch (err) {
  check('Browser audit execution', false, err.message);
} finally {
  if (browser) await browser.close();
  if (previewProc) previewProc.kill('SIGTERM');
}

const failed = results.filter((r) => !r.ok);
console.log(`\n=== GATEKEEPER SUMMARY: ${results.length - failed.length}/${results.length} PASSED ===`);
if (failed.length > 0) {
  console.error('GATEKEEPER FAILED. Fix all FAIL items above and re-run.');
  process.exit(1);
}
console.log('GATEKEEPER 100% PASSED! Safe to commit & push.');
process.exit(0);
