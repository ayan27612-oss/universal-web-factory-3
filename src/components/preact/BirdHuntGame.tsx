import { useEffect, useRef, useState } from 'preact/hooks';
import { DIFFICULTIES, accuracyPercent, comboMultiplier, formatClock, type DifficultyId } from '../../lib/game/engine';
import type { GameStats, PopupEvent } from '../../lib/game/scene';
import { loadSkyHunterBestScore, loadSkyHunterSettings, saveSkyHunterBestScore, saveSkyHunterSettings } from '../../lib/storage';

type Phase = 'idle' | 'playing' | 'paused' | 'ended';

const DEFAULT_STATS: GameStats = {
  score: 0,
  hits: 0,
  shots: 0,
  streak: 0,
  bestStreak: 0,
  escaped: 0,
  ammo: 6,
  clipSize: 6,
  reloading: false,
  timeLeft: 60,
  durationSec: 60,
  mode: 'ambient',
  paused: false,
};

const DIFFICULTY_IDS: DifficultyId[] = ['rookie', 'patrol', 'ace'];

const toneClasses: Record<PopupEvent['tone'], string> = {
  hit: 'bg-(--color-deep) text-(--color-ondeep)',
  gold: 'bg-[#b45309] text-white',
  miss: 'bg-(--color-sheet)/90 text-(--color-ink-soft)',
  info: 'bg-(--color-teal-deep) text-white',
};

const btnBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-45';
const btnGhost = `${btnBase} border border-(--color-line) bg-(--color-sheet) text-(--color-ink) hover:bg-(--color-paper)`;

function statsChanged(a: GameStats, b: GameStats): boolean {
  return (
    a.score !== b.score ||
    a.hits !== b.hits ||
    a.shots !== b.shots ||
    a.streak !== b.streak ||
    a.bestStreak !== b.bestStreak ||
    a.escaped !== b.escaped ||
    a.ammo !== b.ammo ||
    a.reloading !== b.reloading ||
    Math.abs(a.timeLeft - b.timeLeft) > 0.05 ||
    a.mode !== b.mode ||
    a.paused !== b.paused
  );
}

export default function BirdHuntGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<import('../../lib/game/scene').BirdHuntScene | null>(null);
  const difficultyRef = useRef<DifficultyId>('patrol');
  const mutedRef = useRef(false);
  const zoomRef = useRef(false);

  const [phase, setPhase] = useState<Phase>('idle');
  const [difficulty, setDifficulty] = useState<DifficultyId>('patrol');
  const [stats, setStats] = useState<GameStats>(DEFAULT_STATS);
  const [popups, setPopups] = useState<PopupEvent[]>([]);
  const [muted, setMuted] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [best, setBest] = useState(0);
  const [fallback, setFallback] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [cross, setCross] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const settings = loadSkyHunterSettings();
    difficultyRef.current = settings.difficulty;
    mutedRef.current = settings.muted;
    zoomRef.current = settings.zoomed;
    setDifficulty(settings.difficulty);
    setMuted(settings.muted);
    setZoomed(settings.zoomed);
    setBest(loadSkyHunterBestScore());

    const poll = window.setInterval(() => {
      const scene = sceneRef.current;
      if (!scene) return;
      const next = scene.getStats();
      setStats((prev) => (statsChanged(prev, next) ? next : prev));
    }, 200);

    void (async () => {
      try {
        const mod = await import('../../lib/game/scene');
        if (cancelled || !containerRef.current) return;
        const scene = mod.createBirdHuntScene(containerRef.current, {
          onPopup: (p) => {
            if (cancelled) return;
            setPopups((prev) => [...prev.slice(-5), p]);
            window.setTimeout(() => {
              if (!cancelled) setPopups((prev) => prev.filter((x) => x.id !== p.id));
            }, 950);
          },
          onStats: (s) => {
            if (!cancelled) setStats(s);
          },
          onEnd: (s) => {
            if (cancelled) return;
            setStats(s);
            setPhase('ended');
            setBest(saveSkyHunterBestScore(s.score));
          },
          onContextLost: () => {
            if (cancelled) return;
            setContextLost(true);
            const scene = sceneRef.current;
            if (scene && scene.getStats().mode === 'playing') {
              scene.setPaused(true);
              setPhase('paused');
            }
          },
          onContextRestored: () => {
            if (!cancelled) setContextLost(false);
          },
        });
        sceneRef.current = scene;
        scene.setMuted(mutedRef.current);
        scene.setZoom(zoomRef.current);
        setStats(scene.getStats());
      } catch {
        if (!cancelled) {
          if (containerRef.current) containerRef.current.replaceChildren();
          setFallback(true);
        }
      }
    })();

    return () => {
      cancelled = true;
      window.clearInterval(poll);
      const scene = sceneRef.current;
      sceneRef.current = null;
      if (scene) scene.destroy();
    };
  }, []);

  const togglePauseRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 'r') sceneRef.current?.reload();
      if (key === 'p') togglePauseRef.current?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const persist = (nextDifficulty: DifficultyId, nextMuted: boolean, nextZoomed: boolean) => {
    difficultyRef.current = nextDifficulty;
    mutedRef.current = nextMuted;
    zoomRef.current = nextZoomed;
    saveSkyHunterSettings({ difficulty: nextDifficulty, muted: nextMuted, zoomed: nextZoomed });
  };

  const chooseDifficulty = (id: DifficultyId) => {
    setDifficulty(id);
    persist(id, muted, zoomed);
  };

  const startRound = () => {
    const scene = sceneRef.current;
    if (!scene || fallback) return;
    scene.setMuted(mutedRef.current);
    scene.setZoom(zoomRef.current);
    scene.start(difficultyRef.current);
    setStats(scene.getStats());
    setPopups([]);
    setPhase('playing');
  };

  const togglePause = () => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (phase === 'playing') {
      scene.setPaused(true);
      setPhase('paused');
    } else if (phase === 'paused') {
      scene.setPaused(false);
      setPhase('playing');
    }
  };
  togglePauseRef.current = togglePause;

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    persist(difficulty, next, zoomed);
    sceneRef.current?.setMuted(next);
  };

  const toggleZoom = () => {
    const next = !zoomed;
    setZoomed(next);
    persist(difficulty, muted, next);
    sceneRef.current?.setZoom(next);
  };

  const onStagePointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setCross({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const onStagePointerDown = (e: PointerEvent) => {
    if (phase !== 'playing') return;
    sceneRef.current?.shoot(e.clientX, e.clientY);
  };

  const playing = phase === 'playing' || phase === 'paused';
  const accuracy = accuracyPercent(stats.hits, stats.shots);
  const liveMult = comboMultiplier(stats.streak);
  const lowTime = stats.timeLeft <= 10 && phase === 'playing';

  return (
    <div className="min-w-0">
      <p className="sr-only" aria-live="polite">
        Score {stats.score}. {stats.hits} hits from {stats.shots} shots. {formatClock(stats.timeLeft)} left.
      </p>

      <div
        role="application"
        aria-label="Sky Hunter 3D game area. Move the pointer to aim, then click or tap to shoot."
        className={`stage-shadow relative aspect-[4/3] w-full touch-none overflow-hidden rounded-[24px] border-4 border-(--color-deep) bg-[#8fd0e8] select-none sm:aspect-[16/10] lg:aspect-[16/9] ${phase === 'playing' ? 'cursor-none' : ''}`}
        onPointerMove={onStagePointerMove}
        onPointerDown={onStagePointerDown}
        onPointerLeave={() => setCross(null)}
      >
        <div ref={containerRef} className="absolute inset-0" />

        {playing && (
          <>
            <div className="pointer-events-none absolute inset-x-0 top-0 grid grid-cols-[1fr_auto_1fr] items-start gap-2 p-2 sm:p-3" aria-hidden="true">
              <div className="min-w-0 justify-self-start rounded-2xl bg-(--color-deep)/85 px-3 py-1.5 text-(--color-ondeep)">
                <p className="tnum truncate font-mono text-base leading-tight font-bold sm:text-xl">{stats.score.toLocaleString()}</p>
                <p className="tnum truncate text-[10px] leading-tight font-bold tracking-wider text-(--color-mute-deep) uppercase sm:text-[11px]">
                  {stats.streak >= 2 ? `Streak ${stats.streak}` : 'Score'}
                  {liveMult > 1 ? ` · ×${liveMult % 1 === 0 ? liveMult.toFixed(0) : liveMult.toFixed(1)}` : ''}
                </p>
              </div>
              <div className={`justify-self-center rounded-2xl px-3 py-1.5 text-center ${lowTime ? 'bg-(--color-accent-deep) text-white' : 'bg-(--color-deep)/85 text-(--color-ondeep)'}`}>
                <p className="tnum font-mono text-base leading-tight font-bold sm:text-xl">{formatClock(stats.timeLeft)}</p>
                <p className="text-[10px] leading-tight font-bold tracking-wider uppercase opacity-80 sm:text-[11px]">Round</p>
              </div>
              <div className="min-w-0 justify-self-end rounded-2xl bg-(--color-deep)/85 px-3 py-1.5 text-right text-(--color-ondeep)">
                <p className="tnum truncate font-mono text-base leading-tight font-bold sm:text-xl">{accuracy}%</p>
                <p className="tnum truncate text-[10px] leading-tight font-bold tracking-wider text-(--color-mute-deep) uppercase sm:text-[11px]">
                  {stats.hits}/{stats.shots} hits
                </p>
              </div>
            </div>

            <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-2 rounded-full bg-(--color-deep)/85 py-1.5 pr-3 pl-2.5 text-(--color-ondeep) sm:bottom-3 sm:left-3" aria-hidden="true">
              <span className="text-[10px] font-bold tracking-wider uppercase sm:text-[11px]">Shells</span>
              <span className="flex items-center gap-1">
                {Array.from({ length: stats.clipSize }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-3.5 w-2 rounded-full ${i < stats.ammo ? (stats.reloading ? 'bg-[#f0a35e]' : 'bg-[#ffb84d]') : 'bg-white/25'}`}
                  />
                ))}
              </span>
              {stats.reloading && <span className="text-[10px] font-bold tracking-wider text-[#f0a35e] uppercase sm:text-[11px]">Reloading</span>}
            </div>
            <div className="tnum pointer-events-none absolute right-2 bottom-2 rounded-full bg-(--color-deep)/85 px-3 py-1.5 font-mono text-xs font-bold text-(--color-ondeep) sm:right-3 sm:bottom-3 sm:text-sm" aria-hidden="true">
              Escaped {stats.escaped}
            </div>
          </>
        )}

        {popups.map((p) => (
          <span
            key={p.id}
            aria-hidden="true"
            className={`score-pop tnum pointer-events-none absolute z-10 rounded-full px-3 py-1 font-mono text-sm font-bold whitespace-nowrap shadow-lg ${toneClasses[p.tone]}`}
            style={{ left: `${p.xPct}%`, top: `${p.yPct}%` }}
          >
            {p.text}
          </span>
        ))}

        {phase === 'playing' && cross && !fallback && (
          <span aria-hidden="true" className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: cross.x, top: cross.y }}>
            <span className={`relative block rounded-full border-2 ${zoomed ? 'h-16 w-16 border-(--color-accent)' : 'h-11 w-11 border-white'} shadow-[0_0_0_2px_rgba(18,32,27,0.55)]`}>
              <span className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_1px_rgba(18,32,27,0.8)]" />
              <span className="absolute top-1/2 -left-2 h-0.5 w-2.5 -translate-y-1/2 bg-white shadow-[0_0_0_1px_rgba(18,32,27,0.5)]" />
              <span className="absolute top-1/2 -right-2 h-0.5 w-2.5 -translate-y-1/2 bg-white shadow-[0_0_0_1px_rgba(18,32,27,0.5)]" />
              <span className="absolute -top-2 left-1/2 h-2.5 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(18,32,27,0.5)]" />
              <span className="absolute -bottom-2 left-1/2 h-2.5 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(18,32,27,0.5)]" />
            </span>
          </span>
        )}

        {contextLost && !fallback ? (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl bg-(--color-deep)/92 p-6 text-center text-(--color-ondeep)">
              <h2 className="font-display text-xl font-bold">The marsh flickered out</h2>
              <p className="mt-2 text-sm leading-relaxed text-(--color-mute-deep)">
                Your device's graphics driver dropped the 3D view for a moment. If it doesn't come back on its own, reload this page —
                your best score is safe on this device either way.
              </p>
              <button
                type="button"
                onClick={() => setContextLost(false)}
                className="mt-4 inline-flex min-h-11 items-center rounded-full bg-(--color-accent-deep) px-6 text-sm font-bold text-white hover:bg-(--color-accent-dark)"
              >
                Hide notice
              </button>
            </div>
          </div>
        ) : fallback ? (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl bg-(--color-deep)/92 p-6 text-center text-(--color-ondeep)">
              <h2 className="font-display text-xl font-bold">3D could not start on this device</h2>
              <p className="mt-2 text-sm leading-relaxed text-(--color-mute-deep)">
                Sky Hunter 3D needs WebGL for its marsh scene. Try a recent browser with hardware acceleration on — the full how-to-play guide below still works, and Ayan can hear about it at{' '}
                <span className="whitespace-nowrap font-bold text-(--color-ondeep)">ayan.careers.123@gmail.com</span>.
              </p>
            </div>
          </div>
        ) : phase === 'idle' ? (
          <div className="pointer-events-none absolute inset-0 flex items-end justify-center p-3 sm:items-center sm:p-4">
            <div className="pointer-events-auto w-full max-w-md rounded-3xl border border-(--color-ondeep)/25 bg-(--color-deep)/92 p-5 text-(--color-ondeep) sm:p-6">
              <p className="text-[11px] font-extrabold tracking-widest text-[#f0a35e] uppercase">First light · live marsh behind you</p>
              <h2 className="mt-1.5 font-display text-2xl leading-tight font-bold sm:text-3xl">The birds are already flying.</h2>
              <p className="mt-2 text-sm leading-relaxed text-(--color-mute-deep)">
                Lead your shots, protect your streak, and reload before the clip runs dry. Pick a patrol, then press play — no download, no sign-up.
              </p>
              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Choose difficulty">
                {DIFFICULTY_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={difficulty === id}
                    onClick={() => chooseDifficulty(id)}
                    className={`${btnBase} px-3.5 ${difficulty === id ? 'bg-(--color-accent-deep) text-white' : 'border border-(--color-ondeep)/40 text-(--color-ondeep) hover:bg-white/10'}`}
                  >
                    {DIFFICULTIES[id].label}
                  </button>
                ))}
              </div>
              <p className="tnum mt-3 text-xs leading-relaxed text-(--color-mute-deep)">
                {DIFFICULTIES[difficulty].blurb}
                {best > 0 ? ` · Best score ${best.toLocaleString()} (saved on this device)` : ''}
              </p>
              <button
                type="button"
                onClick={startRound}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent-deep) px-7 text-base font-bold text-white transition hover:bg-(--color-accent-dark) sm:w-auto"
              >
                ▶ Play — hunt now
              </button>
            </div>
          </div>
        ) : phase === 'paused' ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
            <div className="pointer-events-auto rounded-3xl bg-(--color-deep)/92 px-6 py-5 text-center text-(--color-ondeep)">
              <h2 className="font-display text-xl font-bold">Round paused</h2>
              <p className="mt-1 text-sm text-(--color-mute-deep)">The marsh is holding its breath.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={togglePause} className="inline-flex min-h-11 items-center rounded-full bg-(--color-accent-deep) px-5 text-sm font-bold text-white hover:bg-(--color-accent-dark)">
                  Resume hunt
                </button>
                <button type="button" onClick={startRound} className="inline-flex min-h-11 items-center rounded-full border border-(--color-ondeep)/40 px-5 text-sm font-bold hover:bg-white/10">
                  Restart round
                </button>
              </div>
            </div>
          </div>
        ) : phase === 'ended' ? (
          <div className="pointer-events-none absolute inset-0 flex items-end justify-center p-3 sm:items-center sm:p-4">
            <div className="pointer-events-auto w-full max-w-md rounded-3xl border border-(--color-ondeep)/25 bg-(--color-deep)/92 p-5 text-(--color-ondeep) sm:p-6">
              <p className="text-[11px] font-extrabold tracking-widest text-[#f0a35e] uppercase">Round over · {DIFFICULTIES[difficulty].label}</p>
              <p className="tnum mt-1 font-display text-4xl leading-none font-bold sm:text-5xl">
                {stats.score.toLocaleString()}
                <span className="ml-2 align-middle font-mono text-sm font-bold text-(--color-mute-deep)">points</span>
              </p>
              <dl className="tnum mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-2xl bg-white/10 px-3 py-2">
                  <dt className="text-[10px] font-bold tracking-wider text-(--color-mute-deep) uppercase">Accuracy</dt>
                  <dd className="font-mono font-bold">
                    {accuracy}% <span className="text-xs font-normal">({stats.hits}/{stats.shots})</span>
                  </dd>
                </div>
                <div className="rounded-2xl bg-white/10 px-3 py-2">
                  <dt className="text-[10px] font-bold tracking-wider text-(--color-mute-deep) uppercase">Best streak</dt>
                  <dd className="font-mono font-bold">{stats.bestStreak} hits</dd>
                </div>
                <div className="rounded-2xl bg-white/10 px-3 py-2">
                  <dt className="text-[10px] font-bold tracking-wider text-(--color-mute-deep) uppercase">Escaped</dt>
                  <dd className="font-mono font-bold">{stats.escaped} birds</dd>
                </div>
                <div className="rounded-2xl bg-white/10 px-3 py-2">
                  <dt className="text-[10px] font-bold tracking-wider text-(--color-mute-deep) uppercase">Best on device</dt>
                  <dd className="font-mono font-bold">{best.toLocaleString()}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={startRound}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent-deep) px-7 text-base font-bold text-white transition hover:bg-(--color-accent-dark) sm:w-auto"
              >
                Hunt again
              </button>
              <p className="mt-2 text-xs text-(--color-mute-deep)">Want a harder dawn? Change patrol below the marsh, then hunt again.</p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2 rounded-3xl border border-(--color-line) bg-(--color-sheet) p-3" aria-label="Game controls">
        <div className="flex flex-wrap gap-1 rounded-full border border-(--color-line) bg-(--color-paper) p-1" role="group" aria-label="Difficulty">
          {DIFFICULTY_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={difficulty === id}
              disabled={phase === 'playing' || phase === 'paused'}
              onClick={() => chooseDifficulty(id)}
              className={`${btnBase} px-3 ${difficulty === id ? 'bg-(--color-deep) text-(--color-ondeep)' : 'text-(--color-ink) hover:bg-(--color-line)/50'}`}
            >
              {DIFFICULTIES[id].label}
            </button>
          ))}
        </div>
        <span className="hidden h-8 w-px bg-(--color-line) sm:block" aria-hidden="true" />
        <button type="button" onClick={() => sceneRef.current?.reload()} disabled={phase !== 'playing'} className={btnGhost}>
          Reload <span className="tnum font-mono text-xs">({stats.ammo}/{stats.clipSize})</span>
        </button>
        <button type="button" aria-pressed={zoomed} onClick={toggleZoom} className={zoomed ? `${btnBase} bg-(--color-teal-deep) text-white hover:bg-(--color-teal)` : btnGhost}>
          Zoom scope
        </button>
        <button type="button" aria-pressed={muted} onClick={toggleMute} className={btnGhost}>
          Sound {muted ? 'off' : 'on'}
        </button>
        <button type="button" onClick={togglePause} disabled={phase !== 'playing' && phase !== 'paused'} className={btnGhost}>
          {phase === 'paused' ? 'Resume' : 'Pause'}
        </button>
        <button type="button" onClick={startRound} disabled={fallback || phase === 'playing'} className={`${btnBase} bg-(--color-accent-deep) px-5 text-white hover:bg-(--color-accent-dark)`}>
          {phase === 'playing' ? 'Hunting…' : 'Restart'}
        </button>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-(--color-ink-soft)">
        <span>
          <strong className="text-(--color-ink)">Aim:</strong> mouse or touch · <strong className="text-(--color-ink)">Shoot:</strong> click / tap ·{' '}
          <strong className="text-(--color-ink)">R</strong> reload · <strong className="text-(--color-ink)">P</strong> pause
        </span>
        {best > 0 && (
          <span className="tnum rounded-full bg-(--color-line)/60 px-3 py-1 font-mono text-xs font-bold text-(--color-ink)">
            Best {best.toLocaleString()}
          </span>
        )}
      </p>
    </div>
  );
}
