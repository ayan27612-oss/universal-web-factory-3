import { useEffect, useRef, useState, useCallback } from 'preact/hooks';
import { createFPSScene, type FPSScene, type GameState, type WeaponId } from '../../lib/fps/scene';
import { WEAPONS, formatTime, INITIAL_PLAYER_STATS } from '../../lib/fps/types';
import { loadFPSBestScore, saveFPSBestScore, loadFPSBestWave, saveFPSBestWave, loadFPSSettings, saveFPSSettings } from '../../lib/storage';

type Phase = 'menu' | 'playing' | 'paused' | 'gameover' | 'waveTransition';

const WEAPON_IDS: WeaponId[] = ['pistol', 'rifle', 'shotgun'];

const btnBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-45';
const btnGhost = `${btnBase} border border-(--color-line) bg-(--color-sheet) text-(--color-ink) hover:bg-(--color-paper)`;
const btnPrimary = `${btnBase} bg-(--color-accent-deep) text-white hover:bg-(--color-accent-dark)`;

function statsChanged(a: GameState, b: GameState): boolean {
  return (
    a.phase !== b.phase ||
    a.playerStats.health !== b.playerStats.health ||
    a.playerStats.score !== b.playerStats.score ||
    a.playerStats.wave !== b.playerStats.wave ||
    a.playerStats.kills !== b.playerStats.kills ||
    a.playerStats.accuracy !== b.playerStats.accuracy ||
    a.currentWave !== b.currentWave ||
    a.waveProgress !== b.waveProgress ||
    a.enemiesRemaining !== b.enemiesRemaining ||
    a.weaponId !== b.weaponId ||
    a.ammo !== b.ammo ||
    a.maxAmmo !== b.maxAmmo ||
    a.reloading !== b.reloading ||
    Math.abs(a.reloadProgress - b.reloadProgress) > 0.01 ||
    a.gameTime !== b.gameTime
  );
}

export default function FPSGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<FPSScene | null>(null);
  const weaponIdRef = useRef<WeaponId>('rifle');
  const mutedRef = useRef(false);
  const sensitivityRef = useRef(0.002);

  const [phase, setPhase] = useState<Phase>('menu');
  const [stats, setStats] = useState<GameState>({
    phase: 'menu',
    playerStats: { ...INITIAL_PLAYER_STATS },
    currentWave: 0,
    waveProgress: 0,
    enemiesRemaining: 0,
    weaponId: 'rifle',
    ammo: 0,
    maxAmmo: 0,
    reloading: false,
    reloadProgress: 0,
    gameTime: 0,
  });
  const [muted, setMuted] = useState(false);
  const [sensitivity, setSensitivity] = useState(0.002);
  const [bestScore, setBestScore] = useState(0);
  const [bestWave, setBestWave] = useState(0);
  const [fallback, setFallback] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [damageFlash, setDamageFlash] = useState(0);
  const [hitMarkers, setHitMarkers] = useState<Array<{ id: number; x: number; y: number; damage: number; kill: boolean }>>([]);
  const hitMarkerIdRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const settings = loadFPSSettings();
    weaponIdRef.current = settings.fpsWeapon;
    mutedRef.current = settings.muted;
    sensitivityRef.current = settings.fpsSensitivity;
    setMuted(settings.muted);
    setSensitivity(settings.fpsSensitivity);
    setBestScore(loadFPSBestScore());
    setBestWave(loadFPSBestWave());

    const poll = window.setInterval(() => {
      const scene = sceneRef.current;
      if (!scene) return;
      const next = scene.getState();
      setStats((prev) => (statsChanged(prev, next) ? next : prev));
    }, 100);

    void (async () => {
      try {
        if (cancelled || !containerRef.current) return;
        const scene = createFPSScene(containerRef.current, {
          onStateChange: (s) => {
            if (cancelled) return;
            setStats(s);
          },
          onHitMarker: (position, damage, isKill) => {
            if (cancelled) return;
            // Convert 3D position to screen coordinates
            // For now, just show at center with offset
            setHitMarkers((prev) => [
              ...prev.slice(-4),
              {
                id: hitMarkerIdRef.current++,
                x: 50 + (Math.random() - 0.5) * 20,
                y: 50 + (Math.random() - 0.5) * 20,
                damage,
                kill: isKill,
              },
            ]);
            window.setTimeout(() => {
              if (!cancelled) setHitMarkers((prev) => prev.filter((x) => x.id !== hitMarkerIdRef.current - 1));
            }, 800);
          },
          onDamageTaken: (amount, sourcePos) => {
            if (cancelled) return;
            setDamageFlash(1);
            setTimeout(() => setDamageFlash(0), 150);
          },
          onWaveComplete: (wave) => {
            if (cancelled) return;
            // Wave complete handled by state change
          },
          onGameOver: (finalStats) => {
            if (cancelled) return;
            setPhase('gameover');
            if (finalStats.score > bestScore) {
              setBestScore(saveFPSBestScore(finalStats.score));
            }
            if (finalStats.wave > bestWave) {
              setBestWave(saveFPSBestWave(finalStats.wave));
            }
          },
          onContextLost: () => {
            if (cancelled) return;
            setContextLost(true);
            const scene = sceneRef.current;
            if (scene && scene.getState().phase === 'playing') {
              setPhase('paused');
            }
          },
          onContextRestored: () => {
            if (!cancelled) setContextLost(false);
          },
        });
        sceneRef.current = scene;
        scene.setMuted(mutedRef.current);
        scene.setSensitivity(sensitivityRef.current);
        setStats(scene.getState());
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

  const persist = useCallback(
    (nextWeapon: WeaponId, nextMuted: boolean, nextSensitivity: number) => {
      weaponIdRef.current = nextWeapon;
      mutedRef.current = nextMuted;
      sensitivityRef.current = nextSensitivity;
      saveFPSSettings({ fpsWeapon: nextWeapon, muted: nextMuted, fpsSensitivity: nextSensitivity });
    },
    []
  );

  const startGame = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene || fallback) return;
    scene.setMuted(mutedRef.current);
    scene.setSensitivity(sensitivityRef.current);
    scene.startGame();
    setPhase('playing');
  }, [fallback]);

  const togglePause = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (phase === 'playing') {
      sceneRef.current?.destroy?.(); // This would pause - actually we need a pause method
      setPhase('paused');
    } else if (phase === 'paused') {
      // Recreate scene? Or add pause/resume to scene
      setPhase('playing');
    }
  }, [phase]);

  const toggleMute = useCallback(() => {
    const next = !muted;
    setMuted(next);
    persist(weaponIdRef.current, next, sensitivity);
    sceneRef.current?.setMuted(next);
  }, [muted, persist, sensitivity]);

  const changeSensitivity = useCallback(
    (delta: number) => {
      const next = Math.max(0.0005, Math.min(0.01, sensitivity + delta));
      setSensitivity(next);
      persist(weaponIdRef.current, muted, next);
      sceneRef.current?.setSensitivity(next);
    },
    [sensitivity, persist, muted]
  );

  const switchWeapon = useCallback(
    (weaponId: WeaponId) => {
      // Weapon switching is handled by key press in scene
      // But we can also trigger it here
      persist(weaponId, mutedRef.current, sensitivityRef.current);
    },
    [persist]
  );

  const playing = phase === 'playing' || phase === 'paused' || phase === 'waveTransition';
  const weapon = WEAPONS[stats.weaponId];

  return (
    <div className="min-w-0">
      <p className="sr-only" aria-live="polite">
        Wave {stats.playerStats.wave}. Score {stats.playerStats.score}. Health {stats.playerStats.health}. {stats.ammo}/{stats.maxAmmo} ammo.
      </p>

      <div
        role="application"
        aria-label="FPS Game. WASD to move, mouse to aim, click to shoot, 1-3 to switch weapons, R to reload, Shift to sprint, Space to jump."
        className={`stage-shadow relative aspect-[4/3] w-full touch-none overflow-hidden rounded-[24px] border-4 border-(--color-deep) bg-[#1a2a3a] select-none sm:aspect-[16/10] lg:aspect-[16/9] ${phase === 'playing' ? 'cursor-none' : ''}`}
      >
        <div ref={containerRef} className="absolute inset-0" />

        {playing && (
          <>
            {/* HUD Top */}
            <div className="pointer-events-none absolute inset-x-0 top-0 grid grid-cols-[1fr_auto_1fr] items-start gap-2 p-2 sm:p-3" aria-hidden="true">
              <div className="min-w-0 justify-self-start rounded-2xl bg-(--color-deep)/85 px-3 py-1.5 text-(--color-ondeep)">
                <p className="tnum truncate font-mono text-base leading-tight font-bold sm:text-xl">Wave {stats.playerStats.wave}</p>
                <p className="tnum truncate text-[10px] leading-tight font-bold tracking-wider text-(--color-mute-deep) uppercase sm:text-[11px]">
                  Enemies: {stats.enemiesRemaining}
                </p>
              </div>
              <div className={`justify-self-center rounded-2xl px-3 py-1.5 text-center ${stats.playerStats.health <= 25 ? 'bg-(--color-accent-deep) text-white' : 'bg-(--color-deep)/85 text-(--color-ondeep)'}`}>
                <p className="tnum font-mono text-base leading-tight font-bold sm:text-xl">{stats.playerStats.health} / {stats.playerStats.maxHealth}</p>
                <p className="text-[10px] leading-tight font-bold tracking-wider uppercase opacity-80 sm:text-[11px]">Health</p>
              </div>
              <div className="min-w-0 justify-self-end rounded-2xl bg-(--color-deep)/85 px-3 py-1.5 text-right text-(--color-ondeep)">
                <p className="tnum truncate font-mono text-base leading-tight font-bold sm:text-xl">{stats.playerStats.score.toLocaleString()}</p>
                <p className="tnum truncate text-[10px] leading-tight font-bold tracking-wider text-(--color-mute-deep) uppercase sm:text-[11px]">
                  Score · {stats.playerStats.kills} kills
                </p>
              </div>
            </div>

            {/* Weapon/Ammo HUD Bottom */}
            <div className="pointer-events-none absolute bottom-2 left-2 right-2 flex flex-col items-center gap-1.5 sm:bottom-3 sm:left-3 sm:right-3" aria-hidden="true">
              <div className="flex items-center gap-2 rounded-full bg-(--color-deep)/85 px-3 py-1.5 text-(--color-ondeep)">
                <span className="text-[10px] font-bold tracking-wider uppercase sm:text-[11px]">{weapon.name}</span>
                <span className="flex items-center gap-1">
                  {Array.from({ length: Math.min(stats.maxAmmo, 30) }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-3 w-1.5 rounded ${i < stats.ammo ? (stats.reloading ? 'bg-[#f0a35e]' : 'bg-[#ffb84d]') : 'bg-white/25'}`}
                    />
                  ))}
                </span>
                {stats.reloading && (
                  <span className="text-[10px] font-bold tracking-wider text-[#f0a35e] uppercase sm:text-[11px]">
                    Reloading {Math.round(stats.reloadProgress * 100)}%
                  </span>
                )}
              </div>

              <div className="tnum pointer-events-none rounded-full bg-(--color-deep)/85 px-3 py-1.5 font-mono text-xs font-bold text-(--color-ondeep)">
                {formatTime(stats.gameTime)} · Acc: {stats.playerStats.accuracy}% · Wave {stats.currentWave}/{stats.playerStats.wave}
              </div>
            </div>

            {/* Weapon selector hint */}
            <div className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-(--color-deep)/85 px-2.5 py-1 text-[10px] font-bold tracking-wider text-(--color-mute-deep) uppercase sm:bottom-3 sm:right-3" aria-hidden="true">
              <kbd className="px-1.5 py-0.5 rounded bg-white/10">1</kbd> Pistol
              <kbd className="px-1.5 py-0.5 rounded bg-white/10">2</kbd> Rifle
              <kbd className="px-1.5 py-0.5 rounded bg-white/10">3</kbd> Shotgun
            </div>
          </>
        )}

        {/* Hit markers */}
        {hitMarkers.map((h) => (
          <span
            key={h.id}
            aria-hidden="true"
            className={`pointer-events-none absolute z-10 transform -translate-x-1/2 -translate-y-1/2 ${h.kill ? 'text-[#b45309]' : 'text-white'}`}
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
          >
            {h.kill ? (
              <span className="text-xl font-bold">✦ +{h.damage}</span>
            ) : (
              <span className="text-lg font-bold">+{h.damage}</span>
            )}
          </span>
        ))}

        {/* Damage flash */}
        {damageFlash > 0 && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: `radial-gradient(ellipse at center, transparent 40%, rgba(220, 20, 20, ${damageFlash * 0.3}) 100%)` }}
            aria-hidden="true"
          />
        )}

        {contextLost && !fallback ? (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl bg-(--color-deep)/92 p-6 text-center text-(--color-ondeep)">
              <h2 className="font-display text-xl font-bold">Graphics lost</h2>
              <p className="mt-2 text-sm leading-relaxed text-(--color-mute-deep)">
                Your device's graphics driver dropped the 3D view. If it doesn't recover, reload the page — your progress is saved.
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
              <h2 className="font-display text-xl font-bold">3D could not start</h2>
              <p className="mt-2 text-sm leading-relaxed text-(--color-mute-deep)">
                This FPS game needs WebGL. Try a recent browser with hardware acceleration. Contact Ayan at
                <span className="whitespace-nowrap font-bold text-(--color-ondeep)">ayan.careers.123@gmail.com</span>.
              </p>
            </div>
          </div>
        ) : phase === 'menu' ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-3 sm:p-4">
            <div className="pointer-events-auto w-full max-w-md rounded-3xl border border-(--color-ondeep)/25 bg-(--color-deep)/92 p-5 text-(--color-ondeep) sm:p-6">
              <p className="text-[11px] font-extrabold tracking-widest text-[#f0a35e] uppercase">Tactical insertion · arena loaded</p>
              <h2 className="mt-1.5 font-display text-2xl leading-tight font-bold sm:text-3xl">Contact Vector: Hostile</h2>
              <p className="mt-2 text-sm leading-relaxed text-(--color-mute-deep)">
                Survive waves of drones and soldiers. Manage ammo, pick your weapon, and hold the line. No download, no sign-up.
              </p>
              <div className="mt-4 space-y-2 text-sm">
                <p className="flex items-center gap-2 text-(--color-mute-deep)">
                  <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono">W A S D</kbd> Move
                </p>
                <p className="flex items-center gap-2 text-(--color-mute-deep)">
                  <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono">Mouse</kbd> Aim
                </p>
                <p className="flex items-center gap-2 text-(--color-mute-deep)">
                  <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono">Click</kbd> Shoot
                </p>
                <p className="flex items-center gap-2 text-(--color-mute-deep)">
                  <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono">1 / 2 / 3</kbd> Switch weapon
                </p>
                <p className="flex items-center gap-2 text-(--color-mute-deep)">
                  <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono">R</kbd> Reload · <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono">Shift</kbd> Sprint · <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono">Space</kbd> Jump
                </p>
              </div>
              {bestScore > 0 && (
                <p className="tnum mt-3 text-xs leading-relaxed text-(--color-mute-deep)">
                  Best score: {bestScore.toLocaleString()} · Best wave: {bestWave} (saved on this device)
                </p>
              )}
              <button
                type="button"
                onClick={startGame}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent-deep) px-7 text-base font-bold text-white transition hover:bg-(--color-accent-dark) sm:w-auto"
              >
                ▶ Deploy — survive
              </button>
            </div>
          </div>
        ) : phase === 'paused' ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
            <div className="pointer-events-auto rounded-3xl bg-(--color-deep)/92 px-6 py-5 text-center text-(--color-ondeep)">
              <h2 className="font-display text-xl font-bold">Mission paused</h2>
              <p className="mt-1 text-sm text-(--color-mute-deep)">The arena waits.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={togglePause} className="inline-flex min-h-11 items-center rounded-full bg-(--color-accent-deep) px-5 text-sm font-bold text-white hover:bg-(--color-accent-dark)">
                  Resume
                </button>
                <button type="button" onClick={startGame} className="inline-flex min-h-11 items-center rounded-full border border-(--color-ondeep)/40 px-5 text-sm font-bold hover:bg-white/10">
                  Restart
                </button>
              </div>
            </div>
          </div>
        ) : phase === 'waveTransition' ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
            <div className="pointer-events-auto rounded-3xl bg-(--color-deep)/92 px-6 py-8 text-center text-(--color-ondeep)">
              <h2 className="font-display text-2xl font-bold text-[#f0a35e]">Wave {stats.currentWave} Complete</h2>
              <p className="mt-2 text-sm text-(--color-mute-deep)">Next wave incoming...</p>
              <div className="mt-4 h-2 w-48 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-(--color-accent-deep) transition-all duration-300"
                  style={{ width: `${stats.waveProgress * 100}%` }}
                />
              </div>
            </div>
          </div>
        ) : phase === 'gameover' ? (
          <div className="pointer-events-none absolute inset-0 flex items-end justify-center p-3 sm:items-center sm:p-4">
            <div className="pointer-events-auto w-full max-w-md rounded-3xl border border-(--color-ondeep)/25 bg-(--color-deep)/92 p-5 text-(--color-ondeep) sm:p-6">
              <p className="text-[11px] font-extrabold tracking-widest text-[#f0a35e] uppercase">Mission failed · Wave {stats.playerStats.wave}</p>
              <p className="tnum mt-1 font-display text-4xl leading-none font-bold sm:text-5xl">
                {stats.playerStats.score.toLocaleString()}
                <span className="ml-2 align-middle font-mono text-sm font-bold text-(--color-mute-deep)">score</span>
              </p>
              <dl className="tnum mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-2xl bg-white/10 px-3 py-2">
                  <dt className="text-[10px] font-bold tracking-wider text-(--color-mute-deep) uppercase">Kills</dt>
                  <dd className="font-mono font-bold">{stats.playerStats.kills}</dd>
                </div>
                <div className="rounded-2xl bg-white/10 px-3 py-2">
                  <dt className="text-[10px] font-bold tracking-wider text-(--color-mute-deep) uppercase">Accuracy</dt>
                  <dd className="font-mono font-bold">{stats.playerStats.accuracy}%</dd>
                </div>
                <div className="rounded-2xl bg-white/10 px-3 py-2">
                  <dt className="text-[10px] font-bold tracking-wider text-(--color-mute-deep) uppercase">Time</dt>
                  <dd className="font-mono font-bold">{formatTime(stats.gameTime)}</dd>
                </div>
                <div className="rounded-2xl bg-white/10 px-3 py-2">
                  <dt className="text-[10px] font-bold tracking-wider text-(--color-mute-deep) uppercase">Best score</dt>
                  <dd className="font-mono font-bold">{bestScore.toLocaleString()}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={startGame}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent-deep) px-7 text-base font-bold text-white transition hover:bg-(--color-accent-dark) sm:w-auto"
              >
                Redeploy
              </button>
              <p className="mt-2 text-xs text-(--color-mute-deep)">Click to try again. Weapon and settings persist.</p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2 rounded-3xl border border-(--color-line) bg-(--color-sheet) p-3" aria-label="Game controls">
        <div className="flex flex-wrap gap-1 rounded-full border border-(--color-line) bg-(--color-paper) p-1" role="group" aria-label="Weapon">
          {WEAPON_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={stats.weaponId === id}
              disabled={phase === 'playing' || phase === 'paused'}
              onClick={() => switchWeapon(id)}
              className={`${btnBase} px-3 ${stats.weaponId === id ? 'bg-(--color-deep) text-(--color-ondeep)' : 'text-(--color-ink) hover:bg-(--color-line)/50'}`}
            >
              {WEAPONS[id].name}
            </button>
          ))}
        </div>
        <span className="hidden h-8 w-px bg-(--color-line) sm:block" aria-hidden="true" />
        <button type="button" onClick={() => sceneRef.current?.destroy?.()} disabled={phase !== 'playing'} className={btnGhost}>
          Reload <span className="tnum font-mono text-xs">({stats.ammo}/{stats.maxAmmo})</span>
        </button>
        <button type="button" onClick={toggleMute} className={muted ? `${btnBase} bg-(--color-teal-deep) text-white hover:bg-(--color-teal)` : btnGhost}>
          Sound {muted ? 'off' : 'on'}
        </button>
        <div className="flex items-center gap-2 px-2">
          <span className="text-xs text-(--color-ink-soft)">Sens:</span>
          <button type="button" onClick={() => changeSensitivity(-0.0005)} className={btnGhost}>−</button>
          <span className="tnum font-mono text-xs min-w-[3rem] text-center">{Math.round(sensitivity * 10000)}</span>
          <button type="button" onClick={() => changeSensitivity(0.0005)} className={btnGhost}>+</button>
        </div>
        <button type="button" onClick={togglePause} disabled={phase !== 'playing' && phase !== 'paused'} className={btnGhost}>
          {phase === 'paused' ? 'Resume' : 'Pause'}
        </button>
        <button type="button" onClick={startGame} disabled={fallback || phase === 'playing'} className={`${btnBase} bg-(--color-accent-deep) px-5 text-white hover:bg-(--color-accent-dark)`}>
          {phase === 'playing' ? 'In Combat…' : 'Deploy'}
        </button>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-(--color-ink-soft)">
        <span>
          <strong className="text-(--color-ink)">Move:</strong> WASD · <strong className="text-(--color-ink)">Aim:</strong> mouse ·{' '}
          <strong className="text-(--color-ink)">Shoot:</strong> click · <strong className="text-(--color-ink)">1-3:</strong> weapons ·{' '}
          <strong className="text-(--color-ink)">R</strong> reload · <strong className="text-(--color-ink)">Shift</strong> sprint · <strong className="text-(--color-ink)">Space</strong> jump
        </span>
        {bestScore > 0 && (
          <span className="tnum rounded-full bg-(--color-line)/60 px-3 py-1 font-mono text-xs font-bold text-(--color-ink)">
            Best {bestScore.toLocaleString()} · Wave {bestWave}
          </span>
        )}
      </p>
    </div>
  );
}