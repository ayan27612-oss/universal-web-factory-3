import * as THREE from 'three';
import {
  BIRD_KINDS,
  DIFFICULTIES,
  afterShot,
  canFire,
  comboMultiplier,
  pickBirdKind,
  pointsForBird,
  spawnIntervalSec,
  type BirdKindId,
  type DifficultyId,
} from './engine';

export interface GameStats {
  score: number;
  hits: number;
  shots: number;
  streak: number;
  bestStreak: number;
  escaped: number;
  ammo: number;
  clipSize: number;
  reloading: boolean;
  timeLeft: number;
  durationSec: number;
  mode: 'ambient' | 'playing' | 'ended';
  paused: boolean;
}

export interface PopupEvent {
  id: number;
  text: string;
  xPct: number;
  yPct: number;
  tone: 'hit' | 'miss' | 'gold' | 'info';
}

export interface SceneCallbacks {
  onPopup?: (p: PopupEvent) => void;
  onStats?: (s: GameStats) => void;
  onEnd?: (s: GameStats) => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

type BirdState = 'fly' | 'fall' | 'down';

interface Bird {
  group: THREE.Group;
  wingL: THREE.Group;
  wingR: THREE.Group;
  hitMesh: THREE.Mesh;
  kind: BirdKindId;
  state: BirdState;
  dir: 1 | -1;
  speed: number;
  baseY: number;
  baseZ: number;
  phase: number;
  flapFreq: number;
  vy: number;
  spin: number;
  rest: number;
  baseScale: number;
}

interface Feather {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  spin: number;
  life: number;
}

interface Puff {
  mesh: THREE.Mesh;
  life: number;
}

const KIND_STYLE: Record<BirdKindId, { body: number; head: number; wing: number; beak: number; tail: number; emissive: number; tailLen: number }> = {
  mallard: { body: 0x8a7a63, head: 0x1e9e57, wing: 0x6b5b45, beak: 0xf2a007, tail: 0x5d4c36, emissive: 0x000000, tailLen: 0.55 },
  pheasant: { body: 0xb45a2a, head: 0x17665a, wing: 0x8f4520, beak: 0xd9c9a8, tail: 0x8f4520, emissive: 0x000000, tailLen: 1.25 },
  songbird: { body: 0x3f8fd2, head: 0x3f8fd2, wing: 0x2b6ea8, beak: 0xf2a007, tail: 0x2b6ea8, emissive: 0x000000, tailLen: 0.42 },
  golden: { body: 0xe8a812, head: 0xf5c542, wing: 0xc47f0a, beak: 0xb93e08, tail: 0xc47f0a, emissive: 0x7a4a00, tailLen: 0.7 },
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class BirdHuntScene {
  private container: HTMLElement;
  private cb: SceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private raycaster = new THREE.Raycaster();
  private lastFrameMs = 0;
  private raf = 0;
  private resizeObs: ResizeObserver | null = null;
  private destroyed = false;

  private birds: Bird[] = [];
  private feathers: Feather[] = [];
  private puffs: Puff[] = [];
  private clouds: THREE.Group[] = [];

  private mode: GameStats['mode'] = 'ambient';
  private paused = false;
  private difficulty: DifficultyId = 'patrol';
  private elapsed = 0;
  private spawnTimer = 0.4;
  private popupId = 0;

  private score = 0;
  private hits = 0;
  private shots = 0;
  private streak = 0;
  private bestStreak = 0;
  private escaped = 0;
  private ammo = 6;
  private reloading = false;
  private reloadTimer = 0;
  private timeLeft = DIFFICULTIES.patrol.durationSec;

  private zoomed = false;
  private muted = false;
  private audioCtx: AudioContext | null = null;

  constructor(container: HTMLElement, callbacks: SceneCallbacks) {
    this.container = container;
    this.cb = callbacks;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.cb.onContextLost?.();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.cb.onContextRestored?.();
    });
    container.appendChild(canvas);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xf2c894, 26, 72);
    this.camera = new THREE.PerspectiveCamera(70, 16 / 9, 0.1, 160);
    this.camera.position.set(0, 3.4, 14);
    this.camera.lookAt(0, 3.4, 0);

    this.buildSky();
    this.buildLights();
    this.buildLandscape();

    this.handleResize();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(() => this.handleResize());
      this.resizeObs.observe(container);
    }
    this.loop();
  }

  /* ---------------- scenery ---------------- */

  private buildSky(): void {
    const geo = new THREE.SphereGeometry(75, 24, 16);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        top: { value: new THREE.Color(0x8fd0e8) },
        mid: { value: new THREE.Color(0xffd9a3) },
        low: { value: new THREE.Color(0xf7b267) },
      },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:
        'uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 vP;' +
        'void main(){ float h = normalize(vP).y; vec3 c = h > 0.08 ? mix(mid, top, smoothstep(0.08, 0.62, h)) : mix(low, mid, smoothstep(-0.25, 0.08, h)); gl_FragColor = vec4(c, 1.0); }',
    });
    this.scene.add(new THREE.Mesh(geo, mat));

    const sun = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshBasicMaterial({ color: 0xffb84d, fog: false }));
    sun.position.set(-16, 9, -34);
    sun.lookAt(0, 3.4, 14);
    this.scene.add(sun);
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(4.4, 32),
      new THREE.MeshBasicMaterial({ color: 0xffcf87, transparent: true, opacity: 0.32, fog: false }),
    );
    halo.position.copy(sun.position);
    halo.lookAt(0, 3.4, 14);
    this.scene.add(halo);
  }

  private buildLights(): void {
    const hemi = new THREE.HemisphereLight(0xfff2d9, 0x5a7d4f, 1.15);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffdfae, 1.7);
    sun.position.set(-10, 12, 8);
    this.scene.add(sun);
  }

  private std(color: number, roughness = 0.9): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
  }

  private buildLandscape(): void {
    const rand = mulberry32(20261219);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(150, 90), this.std(0x6f9e52, 1));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, -12);
    this.scene.add(ground);

    for (let i = 0; i < 7; i++) {
      const patch = new THREE.Mesh(new THREE.CircleGeometry(2 + rand() * 3.5, 18), this.std(i % 2 ? 0x639549 : 0x7fae5e, 1));
      patch.rotation.x = -Math.PI / 2;
      patch.position.set((rand() - 0.5) * 34, 0.012, 2 - rand() * 14);
      patch.scale.set(1.5, 0.8, 1);
      this.scene.add(patch);
    }

    const pondMat = new THREE.MeshStandardMaterial({ color: 0x4ea3b8, roughness: 0.25, metalness: 0.15 });
    const pond = new THREE.Mesh(new THREE.CircleGeometry(4.2, 28), pondMat);
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(-7, 0.03, 0.5);
    pond.scale.set(1.45, 0.78, 1);
    this.scene.add(pond);
    const pond2 = new THREE.Mesh(new THREE.CircleGeometry(2.6, 24), pondMat);
    pond2.rotation.x = -Math.PI / 2;
    pond2.position.set(8.5, 0.03, -2);
    pond2.scale.set(1.3, 0.75, 1);
    this.scene.add(pond2);

    const hill = (x: number, z: number, r: number, sx: number, color: number) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 12), this.std(color, 1));
      m.position.set(x, -r * 0.62, z);
      m.scale.set(sx, 1, 0.65);
      this.scene.add(m);
    };
    hill(-15, -24, 9, 1.7, 0x87a878);
    hill(11, -26, 11, 1.6, 0x7fa88f);
    hill(0, -34, 13, 1.9, 0x93b49b);

    const tree = (x: number, z: number, s: number) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.22 * s, 2 * s, 7), this.std(0x6d4c33, 1));
      trunk.position.y = 1 * s;
      g.add(trunk);
      const greens = [0x4e7d3a, 0x5d8f45, 0x6fa050];
      for (let i = 0; i < 3; i++) {
        const blob = new THREE.Mesh(new THREE.SphereGeometry((1.15 - i * 0.22) * s, 10, 8), this.std(greens[i % 3], 1));
        blob.position.set((rand() - 0.5) * 0.9 * s, (2 + i * 0.75) * s, (rand() - 0.5) * 0.7 * s);
        g.add(blob);
      }
      g.position.set(x, 0, z);
      this.scene.add(g);
    };
    tree(-12.5, -5, 1.25);
    tree(-14, -8.5, 1);
    tree(12.5, -6, 1.35);
    tree(14.5, -9.5, 1);
    tree(-9.5, -11, 0.9);
    tree(9, -12, 0.95);

    const reed = (x: number, z: number) => {
      const h = 1.25 + rand() * 1.1;
      const g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.055, h, 5), this.std(0x4e7d3a, 1));
      stem.position.y = h / 2;
      g.add(stem);
      if (rand() < 0.45) {
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.5, 6), this.std(0x6d4c33, 1));
        tip.position.y = h + 0.12;
        g.add(tip);
      }
      g.position.set(x, 0, z);
      g.rotation.z = (rand() - 0.5) * 0.12;
      this.scene.add(g);
    };
    for (let i = 0; i < 30; i++) {
      const cluster = rand() < 0.55 ? -7 : 8.5;
      reed(cluster + (rand() - 0.5) * 8, 1.8 - rand() * 3.2);
    }
    for (let i = 0; i < 16; i++) reed((rand() - 0.5) * 30, -3 - rand() * 6);

    const tuftGeo = new THREE.ConeGeometry(0.17, 0.55, 5);
    for (let i = 0; i < 70; i++) {
      const tuft = new THREE.Mesh(tuftGeo, this.std(rand() < 0.5 ? 0x5d8f45 : 0x7fae5e, 1));
      tuft.position.set((rand() - 0.5) * 36, 0.24, 3 - rand() * 15);
      tuft.rotation.set((rand() - 0.5) * 0.35, rand() * Math.PI, (rand() - 0.5) * 0.35);
      this.scene.add(tuft);
    }

    const flowerGeo = new THREE.SphereGeometry(0.09, 6, 5);
    const flowerMats = [this.std(0xffd34d, 0.7), this.std(0xffffff, 0.7), this.std(0xf2a7c3, 0.7)];
    for (let i = 0; i < 26; i++) {
      const f = new THREE.Mesh(flowerGeo, flowerMats[i % 3]);
      f.position.set((rand() - 0.5) * 30, 0.3 + rand() * 0.25, 2.5 - rand() * 12);
      this.scene.add(f);
    }

    for (let i = 0; i < 6; i++) {
      const cloud = this.makeCloud(-24 + rand() * 48, 8 + rand() * 4, -20 - rand() * 8, 0.9 + rand() * 0.9);
      cloud.userData.speed = 0.18 + rand() * 0.3;
      this.clouds.push(cloud);
      this.scene.add(cloud);
    }
  }

  private makeCloud(x: number, y: number, z: number, s: number): THREE.Group {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, transparent: true, opacity: 0.92, emissive: 0xffffff, emissiveIntensity: 0.22 });
    const puffs: Array<[number, number, number, number]> = [
      [0, 0, 0, 1.5],
      [-1.5, -0.15, 0.2, 1],
      [1.5, -0.1, -0.2, 1.1],
      [0.7, 0.4, 0.3, 0.9],
      [-0.8, 0.35, -0.2, 0.85],
    ];
    for (const [px, py, pz, r] of puffs) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat);
      m.position.set(px, py, pz);
      m.scale.set(1.25, 0.55, 0.8);
      g.add(m);
    }
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    return g;
  }

  /* ---------------- birds ---------------- */

  private halfWidthAt(z: number): number {
    const dist = Math.max(4, this.camera.position.z - z);
    const halfH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * dist;
    return halfH * Math.max(0.5, this.camera.aspect);
  }

  private makeBirdMesh(kind: BirdKindId): { group: THREE.Group; wingL: THREE.Group; wingR: THREE.Group; hitMesh: THREE.Mesh } {
    const st = KIND_STYLE[kind];
    const group = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({ color: st.body, roughness: 0.8, flatShading: true, emissive: st.emissive, emissiveIntensity: 0.35 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), bodyMat);
    body.scale.set(1.35, 0.82, 0.85);
    group.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 10), this.std(st.head, 0.75));
    head.position.set(0.58, 0.28, 0);
    group.add(head);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 8), this.std(st.beak, 0.6));
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(0.95, 0.24, 0);
    group.add(beak);

    const eyeMat = this.std(0x141210, 0.4);
    for (const side of [1, -1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), eyeMat);
      eye.position.set(0.74, 0.36, 0.24 * side);
      group.add(eye);
    }

    const tail = new THREE.Mesh(new THREE.BoxGeometry(st.tailLen, 0.07, 0.42), this.std(st.tail, 0.85));
    tail.position.set(-0.55 - st.tailLen / 2 + 0.25, 0.12, 0);
    tail.rotation.z = 0.18;
    group.add(tail);

    const makeWing = (side: 1 | -1): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(-0.05, 0.22, 0.16 * side);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.055, 0.95), this.std(st.wing, 0.85));
      wing.position.set(-0.08, 0, 0.5 * side);
      wing.rotation.y = 0.18 * side;
      pivot.add(wing);
      group.add(pivot);
      return pivot;
    };
    const wingL = makeWing(1);
    const wingR = makeWing(-1);

    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 10, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    hitMesh.position.set(0.15, 0.15, 0);
    group.add(hitMesh);

    return { group, wingL, wingR, hitMesh };
  }

  private spawnBird(): void {
    const cfg = DIFFICULTIES[this.difficulty];
    const ambient = this.mode === 'ambient';
    const kind = pickBirdKind(Math.random());
    const kc = BIRD_KINDS[kind];
    const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    const built = this.makeBirdMesh(kind);
    const baseScale = (ambient ? 1 : cfg.birdScale) * kc.size;
    built.group.scale.setScalar(baseScale);
    built.hitMesh.scale.setScalar(kind === 'songbird' ? 1.15 : 0.98);

    const z = -2.5 + Math.random() * 4.5;
    const half = this.halfWidthAt(z);
    built.group.position.set(dir > 0 ? -half - 2 : half + 2, 0, z);
    built.group.rotation.y = dir > 0 ? 0 : Math.PI;
    this.scene.add(built.group);

    const speedScale = ambient ? 0.62 : cfg.speedScale;
    this.birds.push({
      ...built,
      kind,
      state: 'fly',
      dir,
      speed: 4.5 * kc.speed * speedScale * (0.9 + Math.random() * 0.25),
      baseY: 3.6 + Math.random() * 3.6,
      baseZ: z,
      phase: Math.random() * Math.PI * 2,
      flapFreq: (kind === 'songbird' ? 16 : kind === 'golden' ? 9 : 12) + Math.random() * 3,
      vy: 0,
      spin: 0,
      rest: 0,
      baseScale,
    });
  }

  private removeBird(index: number): void {
    const bird = this.birds[index];
    if (!bird) return;
    this.scene.remove(bird.group);
    bird.group.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = (mesh as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    this.birds.splice(index, 1);
  }

  private burstFeathers(pos: THREE.Vector3, kind: BirdKindId): void {
    const color = KIND_STYLE[kind].wing;
    const geo = new THREE.BoxGeometry(0.16, 0.03, 0.09);
    for (let i = 0; i < 12; i++) {
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 }));
      mesh.position.copy(pos);
      mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      this.scene.add(mesh);
      this.feathers.push({
        mesh,
        vel: new THREE.Vector3((Math.random() - 0.5) * 3.2, Math.random() * 2.2, (Math.random() - 0.5) * 2.4),
        spin: (Math.random() - 0.5) * 10,
        life: 0,
      });
    }
  }

  private ringPuff(pos: THREE.Vector3): void {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff4de, transparent: true, opacity: 0.85, depthWrite: false }),
    );
    mesh.position.copy(pos);
    this.scene.add(mesh);
    this.puffs.push({ mesh, life: 0 });
  }

  /* ---------------- public API ---------------- */

  getStats(): GameStats {
    const cfg = DIFFICULTIES[this.difficulty];
    return {
      score: this.score,
      hits: this.hits,
      shots: this.shots,
      streak: this.streak,
      bestStreak: this.bestStreak,
      escaped: this.escaped,
      ammo: this.ammo,
      clipSize: cfg.clipSize,
      reloading: this.reloading,
      timeLeft: Math.max(0, this.timeLeft),
      durationSec: cfg.durationSec,
      mode: this.mode,
      paused: this.paused,
    };
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  setZoom(zoomed: boolean): void {
    this.zoomed = zoomed;
    this.camera.fov = zoomed ? 38 : 70;
    this.camera.updateProjectionMatrix();
  }

  start(difficulty: DifficultyId): void {
    this.difficulty = DIFFICULTIES[difficulty] ? difficulty : 'patrol';
    const cfg = DIFFICULTIES[this.difficulty];
    for (let i = this.birds.length - 1; i >= 0; i--) this.removeBird(i);
    for (const f of this.feathers) {
      this.scene.remove(f.mesh);
      f.mesh.geometry.dispose();
      (f.mesh.material as THREE.Material).dispose();
    }
    this.feathers = [];
    for (const p of this.puffs) {
      this.scene.remove(p.mesh);
      p.mesh.geometry.dispose();
      (p.mesh.material as THREE.Material).dispose();
    }
    this.puffs = [];

    this.score = 0;
    this.hits = 0;
    this.shots = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.escaped = 0;
    this.ammo = cfg.clipSize;
    this.reloading = false;
    this.reloadTimer = 0;
    this.timeLeft = cfg.durationSec;
    this.mode = 'playing';
    this.paused = false;
    this.spawnTimer = 0.35;
    this.ensureAudio();
    this.emitStats();
  }

  setPaused(paused: boolean): void {
    if (this.mode !== 'playing') return;
    this.paused = paused;
    this.emitStats();
  }

  reload(): void {
    if (this.mode !== 'playing' || this.paused || this.reloading) return;
    const cfg = DIFFICULTIES[this.difficulty];
    if (this.ammo >= cfg.clipSize) return;
    this.beginReload();
    this.emitStats();
  }

  shoot(clientX: number, clientY: number): void {
    if (this.mode !== 'playing' || this.paused) return;
    const cfg = DIFFICULTIES[this.difficulty];

    if (this.reloading) {
      this.popup('Reloading…', 50, 62, 'info');
      return;
    }
    if (!canFire(this.ammo, this.reloading)) {
      this.beginReload();
      this.emitStats();
      return;
    }

    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPct = Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(92, Math.max(6, ((clientY - rect.top) / rect.height) * 100));

    this.ammo = afterShot(this.ammo);
    this.shots += 1;
    this.ensureAudio();
    this.soundShot();

    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const hitMeshes = this.birds.filter((b) => b.state === 'fly').map((b) => b.hitMesh);
    const intersections = hitMeshes.length ? this.raycaster.intersectObjects(hitMeshes, false) : [];
    const first = intersections[0];

    if (first) {
      const bird = this.birds.find((b) => b.hitMesh === first.object);
      if (bird) {
        const streakBefore = this.streak;
        const points = pointsForBird(bird.kind, streakBefore, this.difficulty);
        const mult = comboMultiplier(streakBefore) * cfg.scoreMul;
        this.score += points;
        this.hits += 1;
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        bird.state = 'fall';
        bird.vy = 0;
        bird.spin = bird.dir * (4 + Math.random() * 3);
        this.burstFeathers(bird.group.position.clone(), bird.kind);
        this.ringPuff(bird.group.position.clone());
        this.soundHit(bird.kind === 'golden');
        const label = mult > 1 ? `+${points} ×${mult % 1 === 0 ? mult.toFixed(0) : mult.toFixed(1)}` : `+${points}`;
        this.popup(label, xPct, yPct, bird.kind === 'golden' ? 'gold' : 'hit');
      }
    } else {
      this.streak = 0;
      this.popup('Miss', xPct, yPct, 'miss');
    }

    if (this.ammo <= 0) this.beginReload();
    this.emitStats();
  }

  destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    if (this.resizeObs) this.resizeObs.disconnect();
    this.resizeObs = null;
    for (let i = this.birds.length - 1; i >= 0; i--) this.removeBird(i);
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    if (this.audioCtx) {
      try {
        void this.audioCtx.close();
      } catch {
        /* already closed */
      }
      this.audioCtx = null;
    }
  }

  /* ---------------- internals ---------------- */

  private popup(text: string, xPct: number, yPct: number, tone: PopupEvent['tone']): void {
    this.popupId += 1;
    this.cb.onPopup?.({ id: this.popupId, text, xPct, yPct, tone });
  }

  private emitStats(): void {
    this.cb.onStats?.(this.getStats());
  }

  private beginReload(): void {
    if (this.reloading) return;
    this.reloading = true;
    this.reloadTimer = 0;
    this.soundReload();
    this.popup('Reloading…', 50, 74, 'info');
  }

  private handleResize(): void {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w <= 0 || h <= 0) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = this.zoomed ? 38 : 70;
    this.camera.updateProjectionMatrix();
  }

  private finishRound(): void {
    this.mode = 'ended';
    this.reloading = false;
    const stats = this.getStats();
    this.emitStats();
    this.cb.onEnd?.(stats);
  }

  private loop = (): void => {
    if (this.destroyed) return;
    this.raf = requestAnimationFrame(this.loop);
    const nowMs = performance.now();
    const rawDt = this.lastFrameMs > 0 ? (nowMs - this.lastFrameMs) / 1000 : 0;
    this.lastFrameMs = nowMs;
    const dt = Math.min(0.05, Math.max(0, Number.isFinite(rawDt) ? rawDt : 0));
    if (!this.paused) {
      this.elapsed += dt;
      this.update(dt);
    }
    this.renderer.render(this.scene, this.camera);
  };

  private update(dt: number): void {
    for (const cloud of this.clouds) {
      cloud.position.x += ((cloud.userData.speed as number) ?? 0.25) * dt;
      if (cloud.position.x > 30) cloud.position.x = -30;
    }

    this.updateFeathers(dt);
    this.updatePuffs(dt);

    if (this.mode === 'playing') {
      this.timeLeft -= dt;
      const cfg = DIFFICULTIES[this.difficulty];
      if (this.reloading) {
        this.reloadTimer += dt * 1000;
        if (this.reloadTimer >= cfg.reloadMs) {
          this.reloading = false;
          this.ammo = cfg.clipSize;
          this.soundReloadDone();
          this.emitStats();
        }
      }
      const progress = 1 - Math.max(0, this.timeLeft) / cfg.durationSec;
      this.spawnTimer -= dt;
      const flying = this.birds.filter((b) => b.state === 'fly').length;
      if (this.spawnTimer <= 0 && flying < cfg.maxConcurrent) {
        this.spawnBird();
        this.spawnTimer = spawnIntervalSec(cfg, progress, Math.random());
      }
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.updateBirds(dt);
        this.finishRound();
        return;
      }
    } else if (this.mode === 'ambient') {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        if (this.birds.filter((b) => b.state === 'fly').length < 5) this.spawnBird();
        this.spawnTimer = 1.4 + Math.random() * 1.6;
      }
    }

    this.updateBirds(dt);
  }

  private updateBirds(dt: number): void {
    for (let i = this.birds.length - 1; i >= 0; i--) {
      const b = this.birds[i];
      if (b.state === 'fly') {
        b.group.position.x += b.dir * b.speed * dt;
        b.group.position.y = b.baseY + Math.sin(this.elapsed * 2.1 + b.phase) * 0.35;
        b.group.position.z = b.baseZ + Math.sin(this.elapsed * 0.8 + b.phase) * 0.3;
        const flap = Math.sin(this.elapsed * b.flapFreq + b.phase) * 0.85;
        b.wingL.rotation.x = flap;
        b.wingR.rotation.x = -flap;
        b.group.rotation.z = Math.sin(this.elapsed * 1.7 + b.phase) * 0.07;

        const limit = this.halfWidthAt(b.group.position.z) + 3;
        if (b.group.position.x > limit || b.group.position.x < -limit) {
          if (this.mode === 'playing') {
            this.escaped += 1;
            if (this.streak > 0) this.streak = 0;
            this.emitStats();
          }
          this.removeBird(i);
          continue;
        }
      } else if (b.state === 'fall') {
        b.vy -= 11 * dt;
        b.group.position.y += b.vy * dt;
        b.group.position.x += b.dir * 1.1 * dt;
        b.group.rotation.z += b.spin * dt;
        b.wingL.rotation.x += (0.9 - b.wingL.rotation.x) * Math.min(1, dt * 6);
        b.wingR.rotation.x += (-0.9 - b.wingR.rotation.x) * Math.min(1, dt * 6);
        if (b.group.position.y <= 0.45) {
          b.group.position.y = 0.45;
          b.state = 'down';
          b.rest = 0;
        }
      } else {
        b.rest += dt;
        if (b.rest > 0.55) {
          const s = Math.max(0.02, 1 - (b.rest - 0.55) * 2.2);
          b.group.scale.setScalar(b.baseScale * s);
          if (b.rest > 1.05) {
            this.removeBird(i);
            continue;
          }
        }
      }
    }
  }

  private updateFeathers(dt: number): void {
    for (let i = this.feathers.length - 1; i >= 0; i--) {
      const f = this.feathers[i];
      f.life += dt;
      f.vel.y -= 2.6 * dt;
      f.vel.multiplyScalar(1 - dt * 1.4);
      f.mesh.position.addScaledVector(f.vel, dt);
      if (f.mesh.position.y < 0.12) f.mesh.position.y = 0.12;
      f.mesh.rotation.x += f.spin * dt;
      f.mesh.rotation.z += f.spin * 0.7 * dt;
      const mat = f.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 1 - f.life / 1.15);
      if (f.life > 1.2) {
        this.scene.remove(f.mesh);
        f.mesh.geometry.dispose();
        mat.dispose();
        this.feathers.splice(i, 1);
      }
    }
  }

  private updatePuffs(dt: number): void {
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const p = this.puffs[i];
      p.life += dt;
      const s = 1 + p.life * 5;
      p.mesh.scale.setScalar(s);
      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.85 - p.life * 2.4);
      if (p.life > 0.4) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        mat.dispose();
        this.puffs.splice(i, 1);
      }
    }
  }

  /* ---------------- sound (synthesised, gesture-gated, failures silent) ---------------- */

  private ensureAudio(): void {
    if (this.audioCtx || this.muted) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) this.audioCtx = new AC();
    } catch {
      this.audioCtx = null;
    }
  }

  private soundShot(): void {
    if (!this.audioCtx || this.muted) return;
    try {
      const ctx = this.audioCtx;
      if (ctx.state === 'suspended') void ctx.resume();
      const dur = 0.16;
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1100;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.55, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start();
    } catch {
      /* sound is decoration — never break the game for it */
    }
  }

  private tone(freqFrom: number, freqTo: number, dur: number, vol: number, delay = 0): void {
    if (!this.audioCtx || this.muted) return;
    try {
      const ctx = this.audioCtx;
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freqFrom, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + dur);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      /* silent by design */
    }
  }

  private soundHit(gold: boolean): void {
    this.tone(gold ? 880 : 540, gold ? 1320 : 820, gold ? 0.3 : 0.18, 0.16);
    if (gold) this.tone(1180, 1760, 0.34, 0.1, 0.09);
  }

  private soundReload(): void {
    this.tone(220, 160, 0.07, 0.12);
    this.tone(300, 210, 0.07, 0.1, 0.09);
  }

  private soundReloadDone(): void {
    this.tone(420, 320, 0.08, 0.12);
  }
}

export function createBirdHuntScene(container: HTMLElement, callbacks: SceneCallbacks): BirdHuntScene {
  return new BirdHuntScene(container, callbacks);
}
