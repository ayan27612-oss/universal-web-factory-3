---
description: Apply a targeted tweak to any page or tool, re-verify via Gatekeeper, push to GitHub, and refresh localhost preview.
---
Read `AGENTS.md`, `specs/00-project-manifest.json`, and `specs/01-design-system.md`.
Requested fix: `$ARGUMENTS` (format: `<route-or-target> <what to change>`).

1. Apply ONLY the requested change cleanly while keeping all 8 pillars and `specs/01-design-system.md` intact (unless the user explicitly asks to change the design system — in which case update `specs/01-design-system.md` too). Never weaken `scripts/verify-gate.mjs`.
2. Run `npm run build` and `node scripts/verify-gate.mjs <target-route>` until EXIT CODE 0 (100% PASS).
3. Commit (`Fix <target>: <short summary>`) and push to GitHub (`git push origin main` if remote exists).
4. Restart detached preview on port `4321` (`nohup npx astro preview --host 0.0.0.0 --port 4321 >/tmp/webfactory-preview.log 2>&1 &`) and return the fresh `http://localhost:4321/<target-route>` link.
