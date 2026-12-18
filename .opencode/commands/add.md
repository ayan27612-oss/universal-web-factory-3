---
description: Add a new tool, sub-page, or landing page to the current project while matching its researched design system, verifying via Gatekeeper, pushing to GitHub, and refreshing preview.
---
Read `AGENTS.md`, `specs/00-founder-profile.md`, `specs/00-project-manifest.json`, and `specs/01-design-system.md`.
Addition requested: `$ARGUMENTS`

1. Research keywords/requirements for `$ARGUMENTS` and save a concise spec under `specs/pages/{slug}.md`.
2. Build the new tool or page strictly adhering to `specs/01-design-system.md` (NEVER modify or break existing live tools/pages). Add full SEO metadata, JSON-LD, and internal cross-links in navigation/footer/related sections.
3. Register the new route in `specs/00-project-manifest.json`.
4. Run unit tests (if tool), `npm run build`, and `node scripts/verify-gate.mjs /{slug}` until EXIT CODE 0 (self-healing loop up to 5 retries).
5. Commit (`Add /{slug}: verified via Gatekeeper`) and push to GitHub (`git push origin main` if remote exists).
6. Restart detached preview on port `4321` (`nohup npx astro preview --host 0.0.0.0 --port 4321 >/tmp/webfactory-preview.log 2>&1 &`) and return `http://localhost:4321/{slug}`.
