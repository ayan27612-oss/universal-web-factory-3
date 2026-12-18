# Niche Research — Sky Hunter 3D (Bird Hunting Game with Three.js)

Project requested: "Build A Bird Hunting Game Using Three.js"
Classification: `tool-website` — a free, instant-play browser game (the interactive tool IS the product), `localFirst: true`. No accounts, no backend, no downloads.

## Target audience
- Casual players aged roughly 10–35 on phones, Chromebooks and laptops who search "play duck hunt online" after school/work and want a round in under two minutes.
- Nostalgia players who grew up with Duck Hunt-style aim-and-shoot games and want a recognisable 3D version that actually feels like hunting a dawn marsh — leading a moving target, managing shells, chasing a streak.
- Parents/teachers evaluating whether it is cartoon-and-clean (feather bursts, tumbling birds, zero gore) rather than violent.
- Emotional signal that converts: **"I'm already playing"** — the game scene is alive behind the start panel (ambient birds over a sunrise marsh), three one-tap difficulty presets, big Play button, no "sign up to play" wall.

## Competitor benchmarks & gaps
- **Classic Duck Hunt clones / Flash-era sites:** instant fun, but cluttered pages, fake download buttons, pop-ads, tiny non-touch targets, broken on mobile. Gap we own: clean dawn-marsh 3D scene, touch-first aiming, zero ads.
- **Big web-3D demos (Three.js examples / itch.io web games):** gorgeous scenes, but they are tech demos — no score loop, no timer, no shells, no reason to replay. Gap we own: a complete 60–90 second round loop (spawn → lead target → hit → streak multiplier → reload → final score + saved best).
- **Mobile hunting apps:** polished, but paywalled, app-store installs, rewarded ads mid-game. Gap we own: free in the browser, offline-friendly static build, all progression (best score, settings) stored only on the player's device.
- **"Shooting gallery" web toys:** static targets, no flight paths or species variety. Gap we own: four species with distinct speed/size/points (mallard, pheasant, songbird, rare golden), sine-bob flight, feather-burst hits, tumbling falls.

## SEO keywords
- Primary: `bird hunting game online`
- Secondary: `play duck hunt game free`, `3d hunting game browser`, `three.js shooting game`, `free online bird shooting game`, `duck hunting game no download`, `aim trainer game online`, `hunting game for kids Chromebook`

## Conversion / utility strategy
1. Above the fold = the playable stage (start panel over a live 3D marsh), not a marketing hero. One job: Press Play.
2. Zero-click start: sensible default difficulty ("Dawn Patrol"), presets visible before Play so a first-timer and an ace both self-select.
3. Immediate feedback loop: crosshair, shell counter, streak multiplier popups ("+150 ×1.5"), accuracy readout — the score chase is visible within seconds.
4. Replay loop: end-of-round panel with accuracy, best-streak, escaped count and saved best score; one-tap "Hunt again".
5. Static guide below the game (how to play, bird/score table, controls, tips, FAQs) captures search intent and teaches leading a target — the skill that makes the second round fun.
6. Trust suite adapts to a game: About tells why Ayan built a 3D hunting toy (Three.js craft), Contact is for feedback/bug reports, Privacy states plainly that best scores never leave the device, Terms cover virtual-only play, IP and liability.

## Game-economy decisions (from research)
- **Rounds, not endless:** 90s rookie / 60s patrol / 45s ace. Short rounds suit snackable sessions and shareable "beat my score" moments.
- **6-shell clip + visible reload:** scarcity forces pacing and gives keyboard/button play a skill lever beyond raw clicking.
- **Streak multiplier (×1 → ×1.5 → ×2):** rewards restraint over spam-clicking; a miss resets the streak, so leading targets matters.
- **Golden bird (5% spawn, 500 pts):** rare-event excitement and a screenshot-worthy moment; deliberately not farmable at higher spawn rates.
- **Zoom scope toggle:** mirrors real hunting optics, helps on Ace difficulty and small phone screens; free because FOV change keeps pointer raycasts correct.
