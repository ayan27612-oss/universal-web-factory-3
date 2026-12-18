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

// Touch control state
interface TouchControls {
  move: { x: number; y: number } | null; // -1 to 1
  aim: { x: number; y: number } | null;  // delta since last frame
  shooting: boolean;
  jumpPressed: boolean;
  reloadPressed: boolean;
  weaponSwitch: WeaponId | null;
}

export default function FPSGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<FPSScene | null>(null);
  const weaponIdRef = useRef<WeaponId>('rifle');
  const mutedRef = useRef(false);
  const sensitivityRef = useRef(0.002);
  const stageRef = useRef<HTMLDivElement>(null);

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

  // Touch controls
  const [touchControls, setTouchControls] = useState<TouchControls>({
    move: null,
    aim: null,
    shooting: false,
    jumpPressed: false,
    reloadPressed: false,
    weaponSwitch: null,
  });
  const touchStateRef = useRef({
    moveId: null as number | null,
    moveStart: { x: 0, y: 0 },
    aimId: null as number | null,
    aimStart: { x: 0, y: 0 },
    aimLast: { x: 0, y: 0 },
  });

  // Detect touch device
  const isTouchDevice = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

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
    if (phase === 'playing') {
      setPhase('paused');
    } else if (phase === 'paused') {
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
      persist(weaponId, mutedRef.current, sensitivityRef.current);
      setTouchControls((prev) => ({ ...prev, weaponSwitch: weaponId }));
      sceneRef.current?.setTouchWeaponSwitch(weaponId);
    },
    [persist]
  );

  // Sync touch controls to scene
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || phase !== 'playing') return;

    scene.setTouchMove(touchControls.move);
    scene.setTouchAim(touchControls.aim);
    scene.setTouchShooting(touchControls.shooting);
    scene.setTouchJump(touchControls.jumpPressed);
    scene.setTouchReload(touchControls.reloadPressed);
    if (touchControls.weaponSwitch) {
      scene.setTouchWeaponSwitch(touchControls.weaponSwitch);
      setTouchControls((prev) => ({ ...prev, weaponSwitch: null }));
    }
  }, [touchControls, phase]);

  // Touch event handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (phase !== 'playing') return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const width = rect.width;
    const leftZone = width * 0.4; // Left 40% = movement joystick
    const rightZone = width * 0.6; // Right 60% = aim/shoot

    for (const touch of e.changedTouches) {
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;

      if (x < leftZone) {
        // Movement joystick
        if (touchStateRef.current.moveId === null) {
          touchStateRef.current.moveId = touch.identifier;
          touchStateRef.current.moveStart = { x, y };
          setTouchControls((prev) => ({ ...prev, move: { x: 0, y: 0 } }));
        }
      } else {
        // Aim/shoot zone
        if (touchStateRef.current.aimId === null) {
          touchStateRef.current.aimId = touch.identifier;
          touchStateRef.current.aimStart = { x, y };
          touchStateRef.current.aimLast = { x, y };
          setTouchControls((prev) => ({ ...prev, aim: { x: 0, y: 0 }, shooting: true }));
        } else if (touch.identifier === touchStateRef.current.aimId) {
          // Multi-touch: if already aiming, this touch shoots
          setTouchControls((prev) => ({ ...prev, shooting: true }));
        }
      }
    }
  }, [phase]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (phase !== 'playing') return;
    e.preventDefault(); // Prevent scrolling

    for (const touch of e.changedTouches) {
      if (touch.identifier === touchStateRef.current.moveId) {
        // Update movement joystick
        const dx = touch.clientX - touchStateRef.current.moveStart.x;
        const dy = touch.clientY - touchStateRef.current.moveStart.y;
        const maxDist = 60; // Max joystick radius in pixels
        const dist = Math.min(maxDist, Math.hypot(dx, dy));
        const angle = Math.atan2(dy, dx);
        setTouchControls((prev) => ({
          ...prev,
          move: { x: Math.cos(angle) * (dist / maxDist), y: Math.sin(angle) * (dist / maxDist) },
        }));
      } else if (touch.identifier === touchStateRef.current.aimId) {
        // Update aim (relative movement)
        const dx = touch.clientX - touchStateRef.current.aimLast.x;
        const dy = touch.clientY - touchStateRef.current.aimLast.y;
        touchStateRef.current.aimLast = { x: touch.clientX, y: touch.clientY };
        setTouchControls((prev) => ({
          ...prev,
          aim: { x: dx * sensitivityRef.current * 2, y: dy * sensitivityRef.current * 2 },
        }));
      }
    }
  }, [phase]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (phase !== 'playing') return;

    for (const touch of e.changedTouches) {
      if (touch.identifier === touchStateRef.current.moveId) {
        touchStateRef.current.moveId = null;
        setTouchControls((prev) => ({ ...prev, move: null }));
      } else if (touch.identifier === touchStateRef.current.aimId) {
        touchStateRef.current.aimId = null;
        setTouchControls((prev) => ({ ...prev, aim: null, shooting: false }));
      } else {
        // Any other touch ending - stop shooting
        setTouchControls((prev) => ({ ...prev, shooting: false }));
      }
    }
  }, [phase]);

  const playing = phase === 'playing' || phase === 'paused' || phase === 'waveTransition';
  const weapon = WEAPONS[stats.weaponId];

  // Joystick visualization
  const joystickStyle = touchControls.move ? {
    transform: `translate(${touchControls.move.x * 30}px, ${touchControls.move.y * 30}px)`,
  } : {};

  return (
    <div className="min-w-0">
      <p className="sr-only" aria-live="polite">
        Wave {stats.playerStats.wave}. Score {stats.playerStats.score}. Health {stats.playerStats.health}. {stats.ammo}/{stats.maxAmmo} ammo.
      </p>

      <div
        ref={stageRef}
        role="application"
        aria-label="FPS Game. Touch: left side = move, right side = aim/shoot. Desktop: WASD move, mouse aim, click shoot."
        className={`stage-shadow relative aspect-[4/3] w-full overflow-hidden rounded-[24px] border-4 border-(--color-deep) bg-[#1a2a3a] select-none sm:aspect-[16/10] lg:aspect-[16/9] ${phase === 'playing' ? (isTouchDevice ? '' : 'cursor-none') : ''}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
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

            {/* Touch Controls Overlay */}
            {isTouchDevice && phase === 'playing' && (
              <>
                {/* Movement Joystick (Left) */}
                <div
                  className="pointer-events-none absolute bottom-6 left-6 z-10"
                  aria-hidden="true"
                >
                  <div className="relative w-28 h-28 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
                    <div
                      className="absolute w-14 h-14 rounded-full bg-white/20 border border-white/30 transition-transform duration-75 ease-out"
                      style={joystickStyle}
                    />
                    <div className="relative z-10 w-10 h-10 rounded-full bg-white/30 border border-white/40" />
                  </div>
                  <p className="text-[10px] text-center text-white/70 mt-1 font-mono tracking-wider uppercase">Move</p>
                </div>

                {/* Action Buttons (Right) */}
                <div className="pointer-events-none absolute bottom-6 right-6 z-10 flex flex-col items-end gap-3" aria-hidden="true">
                  {/* Jump */}
                  <button
                    type="button"
                    className={`pointer-events-auto w-14 h-14 rounded-full bg-(--color-deep)/85 border border-white/20 flex items-center justify-center text-white font-bold text-xl transition active:scale-95 ${touchControls.jumpPressed ? 'bg-(--color-accent-deep)' : ''}`}
                    onTouchStart={() => setTouchControls((p) => ({ ...p, jumpPressed: true }))}
                    onTouchEnd={() => setTouchControls((p) => ({ ...p, jumpPressed: false }))}
                    onClick={() => {}} // Prevent click delay
                  >
                    ↑
                  </button>

                  {/* Reload */}
                  <button
                    type="button"
                    className={`pointer-events-auto w-14 h-14 rounded-full bg-(--color-deep)/85 border border-white/20 flex items-center justify-center text-white font-bold text-sm transition active:scale-95 ${stats.reloading ? 'bg-[#f0a35e]' : ''}`}
                    onTouchStart={() => setTouchControls((p) => ({ ...p, reloadPressed: true }))}
                    onTouchEnd={() => setTouchControls((p) => ({ ...p, reloadPressed: false }))}
                    onClick={() => {sceneRef.current?.destroy?.()}}
                    disabled={phase !== 'playing'}
                  >
                    ⟳
                  </button>

                  {/* Weapon Switch */}
                  <div className="pointer-events-auto flex flex-row gap-2">
                    {WEAPON_IDS.map((id) => (
                      <button
                        key={id}
                        type="button"
                        className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-white font-bold text-xs transition active:scale-95 ${stats.weaponId === id
                          ? 'bg-(--color-accent-deep) border-(--color-accent-deep)'
                          : 'bg-(--color-deep)/85 border-white/20'}`}
                        onTouchStart={() => switchWeapon(id)}
                        onClick={() => {}}
                      >
                        {id === 'pistol' && '🔫'}
                        {id === 'rifle' && '🎯'}
                        {id === 'shotgun' && '💥'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Shoot Button (Large, right side) */}
                <div
                  className="pointer-events-none absolute bottom-6 right-6 z-10"
                  style={{ transform: 'translateX(80px)' }}
                  aria-hidden="true"
                >
                  <button
                    type="button"
                    className={`pointer-events-auto w-20 h-20 rounded-full bg-(--color-accent-deep) border-2 border-white/30 flex items-center justify-center text-white font-bold text-2xl transition active:scale-95 ${touchControls.shooting ? 'scale-110 bg-(--color-accent-dark)' : ''}`}
                    onTouchStart={() => setTouchControls((p) => ({ ...p, shooting: true }))}
                    onTouchEnd={() => setTouchControls((p) => ({ ...p, shooting: false }))}
                    onTouchCancel={() => setTouchControls((p) => ({ ...p, shooting: false }))}
                    onClick={() => {}}
                  >
                    🎯
                  </button>
                  <p className="text-[10px] text-center text-white/70 mt-1 font-mono tracking-wider uppercase">Fire</p>
                </div>
              </>
            )}

            {/* Weapon selector hint (desktop) */}
            {!isTouchDevice && (
              <div className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-(--color-deep)/85 px-2.5 py-1 text-[10px] font-bold tracking-wider text-(--color-mute-deep) uppercase sm:bottom-3 sm:right-3" aria-hidden="true">
                <kbd className="px-1.5 py-0.5 rounded bg-white/10">1</kbd> Pistol
                <kbd className="px-1.5 py-0.5 rounded bg-white/10">2</kbd> Rifle
                <kbd className="px-1.5 py-0.5 rounded bg-white/10">3</kbd> Shotgun
              </div>
            )}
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
                {isTouchDevice ? (
                  <>
                    <p className="flex items-center gap-2 text-(--color-mute-deep)">
                      <span className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white text-sm">👆</span>
                      Left side: drag to move
                    </p>
                    <p className="flex items-center gap-2 text-(--color-mute-deep)">
                      <span className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white text-sm">🎯</span>
                      Right side: drag to aim, hold 🎯 to shoot
                    </p>
                    <p className="flex items-center gap-2 text-(--color-mute-deep)">
                      <span className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white text-sm">↑</span>
                      Tap buttons: jump, reload, switch weapon
                    </p>
                  </>
                ) : (
                  <>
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
                  </>
                )}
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
          {isTouchDevice ? (
            <>Left: drag move · Right: drag aim + hold 🎯 fire · Buttons: jump/reload/switch</>
          ) : (
            <>
              <strong className="text-(--color-ink)">Move:</strong> WASD · <strong className="text-(--color-ink)">Aim:</strong> mouse ·{' '}
              <strong className="text-(--color-ink)">Shoot:</strong> click · <strong className="text-(--color-ink)">1-3:</strong> weapons ·{' '}
              <strong className="text-(--color-ink)">R</strong> reload · <strong className="text-(--color-ink)">Shift</strong> sprint · <strong className="text-(--color-ink)">Space</strong> jump
            </>
          )}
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