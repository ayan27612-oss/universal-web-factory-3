import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  WEAPONS,
  ENEMIES,
  WAVES,
  INITIAL_PLAYER_STATS,
  type WeaponId,
  type EnemyType,
  type WaveConfig,
  type PlayerStats,
  type GameState,
  clampFinite,
  calculateAccuracy,
  formatTime,
} from './types';

export interface FPSSceneCallbacks {
  onStateChange?: (state: GameState) => void;
  onHitMarker?: (position: THREE.Vector3, damage: number, isKill: boolean) => void;
  onDamageTaken?: (amount: number, sourcePosition: THREE.Vector3) => void;
  onWaveComplete?: (wave: number) => void;
  onGameOver?: (finalStats: PlayerStats) => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

interface EnemyInstance {
  id: number;
  type: EnemyType;
  config: ReturnType<typeof ENEMIES[EnemyType]>;
  mesh: THREE.Group;
  health: number;
  maxHealth: number;
  lastAttack: number;
  targetPosition: THREE.Vector3;
  state: 'idle' | 'chasing' | 'attacking' | 'dead';
  deathTimer: number;
}

interface BulletImpact {
  position: THREE.Vector3;
  normal: THREE.Vector3;
  time: number;
  size: number;
}

interface MuzzleFlash {
  mesh: THREE.Mesh;
  time: number;
  duration: number;
}

const ENEMY_ID_COUNTER = { current: 0 };

function generateEnemyId(): number {
  return ENEMY_ID_COUNTER.current++;
}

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

export class FPSScene {
  private container: HTMLElement;
  private cb: FPSSceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private raycaster = new THREE.Raycaster();
  private lastFrameMs = 0;
  private raf = 0;
  private resizeObs: ResizeObserver | null = null;
  private destroyed = false;

  // Game state
  private state: GameState = {
    phase: 'menu',
    playerStats: { ...INITIAL_PLAYER_STATS },
    currentWave: 0,
    waveProgress: 0,
    enemiesRemaining: 0,
    weaponId: 'rifle',
    ammo: WEAPONS.rifle.maxAmmo,
    maxAmmo: WEAPONS.rifle.maxAmmo,
    reloading: false,
    reloadProgress: 0,
    gameTime: 0,
  };

  // Player
  private playerVelocity = new THREE.Vector3();
  private playerDirection = new THREE.Vector3();
  private moveForward = false;
  private moveBackward = false;
  private moveLeft = false;
  private moveRight = false;
  private canJump = false;
  private isSprinting = false;
  private playerHeight = 1.7;
  private playerRadius = 0.3;
  private gravity = 30;
  private jumpVelocity = 12;
  private moveSpeed = 6;
  private sprintMultiplier = 1.6;

  // Camera/look
  private yaw = 0;
  private pitch = 0;
  private pointerLocked = false;
  private sensitivity = 0.002;

  // Touch input
  private touchMove: { x: number; y: number } | null = null;
  private touchAim: { x: number; y: number } | null = null;
  private touchShooting = false;
  private touchJump = false;
  private touchReload = false;
  private touchWeaponSwitch: WeaponId | null = null;

  // Weapon
  private weaponGroup = new THREE.Group();
  private weaponMesh: THREE.Group | null = null;
  private muzzleFlash: MuzzleFlash | null = null;
  private lastFireTime = 0;
  private recoilOffset = new THREE.Vector3();
  private recoilRecovery = 0;
  private bobOffset = 0;
  private bobPhase = 0;

  // Enemies
  private enemies: EnemyInstance[] = [];
  private waveConfig: WaveConfig | null = null;
  private waveSpawnQueue: Array<{ type: EnemyType; count: number; delay: number; nextSpawn: number }> = [];
  private waveStartTime = 0;

  // Effects
  private bulletImpacts: BulletImpact[] = [];
  private muzzleFlashes: MuzzleFlash[] = [];
  private particleSystems: THREE.Points[] = [];

  // Audio
  private audioCtx: AudioContext | null = null;
  private muted = false;

  // Input
  private keys = new Set<string>();
  private mouseDown = false;

  // Environment
  private groundMesh: THREE.Mesh | null = null;
  private skyMesh: THREE.Mesh | null = null;
  private colliderMeshes: THREE.Mesh[] = [];

  // GLB Models (optional)
  private glbModels: Map<string, THREE.Group> = new Map();
  private modelsLoaded = false;

  constructor(container: HTMLElement, callbacks: FPSSceneCallbacks) {
    this.container = container;
    this.cb = callbacks;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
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
    this.scene.fog = new THREE.Fog(0x88aacc, 10, 100);
    this.camera = new THREE.PerspectiveCamera(75, 16 / 9, 0.1, 200);
    this.camera.position.set(0, this.playerHeight, 0);

    this.buildEnvironment();
    this.buildWeapon();
    this.setupInput();
    this.tryLoadGLBModels();

    this.handleResize();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(() => this.handleResize());
      this.resizeObs.observe(container);
    }
    this.loop();
  }

  /* ---------------- Environment ---------------- */

  private buildEnvironment(): void {
    // Sky dome
    const skyGeo = new THREE.SphereGeometry(100, 32, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x446688) },
        midColor: { value: new THREE.Color(0x88aacc) },
        horizonColor: { value: new THREE.Color(0xaaccff) },
      },
      vertexShader: 'varying vec3 vWorldPosition; void main(){ vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:
        'uniform vec3 topColor; uniform vec3 midColor; uniform vec3 horizonColor; varying vec3 vWorldPosition; void main(){ float h = normalize(vWorldPosition).y; vec3 c = h > 0.0 ? mix(midColor, topColor, h) : mix(horizonColor, midColor, h + 1.0); gl_FragColor = vec4(c, 1.0); }',
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyMesh);

    // Sun
    const sunLight = new THREE.DirectionalLight(0xffffee, 2.5);
    sunLight.position.set(50, 80, 30);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 200;
    sunLight.shadow.camera.left = -50;
    sunLight.shadow.camera.right = 50;
    sunLight.shadow.camera.top = 50;
    sunLight.shadow.camera.bottom = -50;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    this.scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0x88ccff, 0x443322, 0.8);
    this.scene.add(hemiLight);

    // Ground
    const groundGeo = new THREE.PlaneGeometry(200, 200, 50, 50);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x335533,
      roughness: 0.9,
      metalness: 0.1,
    });
    this.groundMesh = new THREE.Mesh(groundGeo, groundMat);
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.receiveShadow = true;
    this.scene.add(this.groundMesh);
    this.colliderMeshes.push(this.groundMesh);

    // Procedural terrain details
    const rand = mulberry32(20261219);
    this.addTerrainDetails(rand);

    // Cover objects
    this.addCoverObjects(rand);

    // Add grid helper for debugging (optional)
    // const grid = new THREE.GridHelper(200, 50, 0x446644, 0x224422);
    // this.scene.add(grid);
  }

  private addTerrainDetails(rand: () => number): void {
    // Grass patches
    const grassGeo = new THREE.ConeGeometry(0.15, 0.5, 4);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x226622, roughness: 1 });
    for (let i = 0; i < 500; i++) {
      const x = (rand() - 0.5) * 180;
      const z = (rand() - 0.5) * 180;
      if (x * x + z * z < 90 * 90) continue; // Keep clear area around center
      const grass = new THREE.Mesh(grassGeo, grassMat);
      grass.position.set(x, 0.25, z);
      grass.rotation.y = rand() * Math.PI * 2;
      grass.scale.setScalar(0.8 + rand() * 0.4);
      this.scene.add(grass);
    }

    // Rocks
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 1, flatShading: true });
    for (let i = 0; i < 40; i++) {
      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.position.set((rand() - 0.5) * 160, 0.5, (rand() - 0.5) * 160);
      rock.scale.setScalar(0.5 + rand() * 1.5);
      rock.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.scene.add(rock);
      this.colliderMeshes.push(rock);
    }
  }

  private addCoverObjects(rand: () => number): void {
    const crateGeo = new THREE.BoxGeometry(2, 2, 2);
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x886644, roughness: 0.8 });
    for (let i = 0; i < 15; i++) {
      const crate = new THREE.Mesh(crateGeo, crateMat);
      const angle = rand() * Math.PI * 2;
      const dist = 15 + rand() * 50;
      crate.position.set(Math.cos(angle) * dist, 1, Math.sin(angle) * dist);
      crate.rotation.y = rand() * Math.PI * 2;
      crate.castShadow = true;
      crate.receiveShadow = true;
      this.scene.add(crate);
      this.colliderMeshes.push(crate);
    }

    // Walls/barriers
    const wallGeo = new THREE.BoxGeometry(8, 3, 1);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x665544, roughness: 0.9 });
    for (let i = 0; i < 8; i++) {
      const wall = new THREE.Mesh(wallGeo, wallMat);
      const angle = (i / 8) * Math.PI * 2 + (rand() - 0.5) * 0.5;
      const dist = 20 + rand() * 20;
      wall.position.set(Math.cos(angle) * dist, 1.5, Math.sin(angle) * dist);
      wall.rotation.y = angle + Math.PI / 2 + (rand() - 0.5) * 0.3;
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);
      this.colliderMeshes.push(wall);
    }
  }

  /* ---------------- Weapon (Procedural) ---------------- */

  private buildWeapon(): void {
    const weapon = new THREE.Group();

    // Rifle body
    const bodyGeo = new THREE.BoxGeometry(0.08, 0.12, 0.6);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3, metalness: 0.8 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    weapon.add(body);

    // Barrel
    const barrelGeo = new THREE.CylinderGeometry(0.025, 0.03, 0.35, 12);
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.2, metalness: 0.9 });
    const barrel = new THREE.Mesh(barrelGeo, barrelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0, -0.3);
    barrel.castShadow = true;
    weapon.add(barrel);

    // Magazine
    const magGeo = new THREE.BoxGeometry(0.06, 0.25, 0.12);
    const magMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.4, metalness: 0.7 });
    const mag = new THREE.Mesh(magGeo, magMat);
    mag.position.set(0, -0.18, 0.1);
    mag.castShadow = true;
    weapon.add(mag);

    // Grip
    const gripGeo = new THREE.BoxGeometry(0.05, 0.18, 0.08);
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 });
    const grip = new THREE.Mesh(gripGeo, gripMat);
    grip.position.set(0, -0.2, 0.2);
    grip.castShadow = true;
    weapon.add(grip);

    // Stock
    const stockGeo = new THREE.BoxGeometry(0.07, 0.1, 0.25);
    const stockMat = new THREE.MeshStandardMaterial({ color: 0x221100, roughness: 0.7 });
    const stock = new THREE.Mesh(stockGeo, stockMat);
    stock.position.set(0, -0.02, 0.4);
    stock.castShadow = true;
    weapon.add(stock);

    // Sight
    const sightGeo = new THREE.BoxGeometry(0.02, 0.04, 0.08);
    const sightMat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.1 });
    const sight = new THREE.Mesh(sightGeo, sightMat);
    sight.position.set(0, 0.1, -0.1);
    sight.castShadow = true;
    weapon.add(sight);

    // Muzzle flash point
    const muzzleGeo = new THREE.SphereGeometry(0.01, 8, 6);
    const muzzleMat = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.muzzleFlash = {
      mesh: new THREE.Mesh(muzzleGeo, muzzleMat),
      time: 0,
      duration: 0,
    };
    this.muzzleFlash.mesh.position.set(0, 0, -0.55);
    weapon.add(this.muzzleFlash.mesh);

    // Position weapon relative to camera
    weapon.position.set(0.3, -0.25, -0.4);
    weapon.rotation.y = -0.15;

    this.weaponMesh = weapon;
    this.camera.add(this.weaponGroup);
    this.weaponGroup.add(weapon);

    // Hide weapon initially
    this.weaponGroup.visible = false;
  }

  /* ---------------- GLB Model Loading ---------------- */

  private async tryLoadGLBModels(): Promise<void> {
    const loader = new THREE.GLTFLoader();
    const modelPaths = {
      rifle: '/models/guns/rifle.glb',
      pistol: '/models/guns/pistol.glb',
      shotgun: '/models/guns/shotgun.glb',
      drone: '/models/enemies/drone.glb',
      soldier: '/models/enemies/soldier.glb',
      heavy: '/models/enemies/heavy.glb',
    };

    // Try to load each model, but don't fail if they don't exist
    for (const [key, path] of Object.entries(modelPaths)) {
      try {
        const gltf = await loader.loadAsync(path);
        const model = gltf.scene.clone(true);
        model.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        this.glbModels.set(key, model);
      } catch {
        // Model not found, will use procedural
      }
    }
    this.modelsLoaded = true;
  }

  private getWeaponModel(weaponId: WeaponId): THREE.Group | null {
    if (!this.modelsLoaded) return null;
    return this.glbModels.get(weaponId)?.clone(true) ?? null;
  }

  private getEnemyModel(enemyType: EnemyType): THREE.Group | null {
    if (!this.modelsLoaded) return null;
    return this.glbModels.get(enemyType)?.clone(true) ?? null;
  }

  /* ---------------- Enemies (Procedural) ---------------- */

  private createEnemyMesh(type: EnemyType): THREE.Group {
    const glbModel = this.getEnemyModel(type);
    if (glbModel) {
      // Scale and position GLB model
      const config = ENEMIES[type];
      glbModel.scale.setScalar(config.size);
      return glbModel;
    }

    // Procedural fallback
    const config = ENEMIES[type];
    const group = new THREE.Group();

    if (type === 'drone') {
      // Drone: floating octahedron with glow
      const bodyGeo = new THREE.OctahedronGeometry(0.4, 0);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: config.color,
        roughness: 0.3,
        metalness: 0.7,
        emissive: config.color,
        emissiveIntensity: 0.3,
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.castShadow = true;
      group.add(body);

      // Rotors
      const rotorGeo = new THREE.BoxGeometry(0.8, 0.02, 0.08);
      const rotorMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.5 });
      for (let i = 0; i < 4; i++) {
        const rotor = new THREE.Mesh(rotorGeo, rotorMat);
        rotor.position.set(0, 0.15, 0);
        rotor.rotation.y = (i / 4) * Math.PI / 2;
        group.add(rotor);
        group.userData.rotors = group.userData.rotors || [];
        group.userData.rotors.push(rotor);
      }

      // Eye light
      const eyeLight = new THREE.PointLight(0x4488ff, 1, 5);
      eyeLight.position.set(0, 0, 0.4);
      group.add(eyeLight);
      group.userData.eyeLight = eyeLight;
    } else {
      // Humanoid (soldier/heavy)
      const height = config.size;
      const bodyWidth = type === 'heavy' ? 0.6 : 0.4;

      // Legs
      const legGeo = new THREE.CylinderGeometry(0.08, 0.1, height * 0.4, 8);
      const legMat = new THREE.MeshStandardMaterial({ color: 0x222244, roughness: 0.7 });
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(side * 0.12, -height * 0.3, 0);
        leg.castShadow = true;
        group.add(leg);
        group.userData.legs = group.userData.legs || [];
        group.userData.legs.push(leg);
      }

      // Body
      const bodyGeo = new THREE.CapsuleGeometry(bodyWidth, height * 0.35, 4, 8);
      const bodyMat = new THREE.MeshStandardMaterial({ color: config.color, roughness: 0.6, metalness: 0.2 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = -height * 0.05;
      body.castShadow = true;
      group.add(body);

      // Head
      const headGeo = new THREE.SphereGeometry(0.18, 12, 10);
      const headMat = new THREE.MeshStandardMaterial({ color: 0xddbb88, roughness: 0.8 });
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.y = height * 0.35;
      head.castShadow = true;
      group.add(head);

      // Helmet for heavy
      if (type === 'heavy') {
        const helmetGeo = new THREE.SphereGeometry(0.22, 12, 10);
        const helmetMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.4, metalness: 0.5 });
        const helmet = new THREE.Mesh(helmetGeo, helmetMat);
        helmet.position.y = height * 0.35;
        helmet.scale.set(1, 0.8, 1);
        helmet.castShadow = true;
        group.add(helmet);
      }

      // Arms (simple)
      const armGeo = new THREE.CylinderGeometry(0.06, 0.08, height * 0.35, 6);
      const armMat = new THREE.MeshStandardMaterial({ color: 0x222244, roughness: 0.7 });
      for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(armGeo, armMat);
        arm.position.set(side * (bodyWidth + 0.1), -height * 0.05, 0);
        arm.rotation.z = side * 0.3;
        arm.castShadow = true;
        group.add(arm);
        group.userData.arms = group.userData.arms || [];
        group.userData.arms.push(arm);
      }

      // Weapon for soldier/heavy
      if (type !== 'drone') {
        const gunGeo = new THREE.BoxGeometry(0.05, 0.05, 0.4);
        const gunMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.8 });
        const gun = new THREE.Mesh(gunGeo, gunMat);
        gun.position.set(0.35, -0.05, 0.2);
        gun.rotation.z = -0.2;
        gun.castShadow = true;
        group.add(gun);
        group.userData.gun = gun;
      }
    }

    // Health bar background (created dynamically)
    const healthBarBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.15),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide })
    );
    healthBarBg.position.y = config.size + 0.5;
    healthBarBg.visible = false;
    group.add(healthBarBg);
    group.userData.healthBarBg = healthBarBg;

    const healthBarFg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 0.1),
      new THREE.MeshBasicMaterial({ color: 0x00ff00, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide })
    );
    healthBarFg.position.y = config.size + 0.5;
    healthBarFg.visible = false;
    group.add(healthBarFg);
    group.userData.healthBarFg = healthBarFg;

    return group;
  }

  private spawnEnemy(type: EnemyType, position: THREE.Vector3): EnemyInstance {
    const config = ENEMIES[type];
    const mesh = this.createEnemyMesh(type);
    mesh.position.copy(position);
    this.scene.add(mesh);

    const enemy: EnemyInstance = {
      id: generateEnemyId(),
      type,
      config,
      mesh,
      health: config.health,
      maxHealth: config.health,
      lastAttack: 0,
      targetPosition: new THREE.Vector3(),
      state: 'idle',
      deathTimer: 0,
    };

    this.enemies.push(enemy);
    return enemy;
  }

  private removeEnemy(index: number): void {
    const enemy = this.enemies[index];
    if (!enemy) return;

    // Clean up mesh
    enemy.mesh.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    this.scene.remove(enemy.mesh);

    this.enemies.splice(index, 1);
  }

  /* ---------------- Shooting ---------------- */

  private shoot(): void {
    if (this.state.phase !== 'playing') return;
    const weapon = WEAPONS[this.state.weaponId];
    const now = performance.now();

    // Check fire rate
    if (now - this.lastFireTime < 1000 / weapon.fireRate) return;

    // Check ammo
    if (this.state.ammo <= 0) {
      this.startReload();
      return;
    }

    // Check reload
    if (this.state.reloading) return;

    this.lastFireTime = now;
    this.state.shotsFired = (this.state.playerStats.shotsFired || 0) + 1;
    this.state.playerStats.shotsFired = this.state.shotsFired;
    this.state.ammo -= weapon.ammoPerShot;

    // Muzzle flash
    this.triggerMuzzleFlash(weapon.muzzleFlashDuration);

    // Recoil
    this.recoilOffset.x += (Math.random() - 0.5) * weapon.recoil * 0.5;
    this.recoilOffset.y += Math.random() * weapon.recoil;
    this.recoilRecovery = weapon.recoil * 2;

    // Sound
    this.playShootSound(weapon.id);

    // Raycast for hits
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

    // Add spread
    const spread = weapon.spread;
    const spreadX = (Math.random() - 0.5) * spread * 2;
    const spreadY = (Math.random() - 0.5) * spread * 2;
    this.raycaster.ray.direction.x += spreadX;
    this.raycaster.ray.direction.y += spreadY;
    this.raycaster.ray.direction.normalize();

    this.raycaster.far = weapon.range;

    // Check enemy hits
    const enemyMeshes: THREE.Mesh[] = [];
    this.enemies.forEach((e) => {
      if (e.state !== 'dead') {
        e.mesh.traverse((obj) => {
          if (obj instanceof THREE.Mesh) enemyMeshes.push(obj);
        });
      }
    });

    const intersections = this.raycaster.intersectObjects(enemyMeshes, false);

    if (intersections.length > 0) {
      const hit = intersections[0];
      // Find which enemy was hit
      let hitEnemy: EnemyInstance | null = null;
      for (const enemy of this.enemies) {
        if (enemy.state === 'dead') continue;
        let found = false;
        enemy.mesh.traverse((obj) => {
          if (obj === hit.object) found = true;
        });
        if (found) {
          hitEnemy = enemy;
          break;
        }
      }

      if (hitEnemy) {
        this.handleEnemyHit(hitEnemy, hit.point, hit.normal, weapon);
      }
    } else {
      // Hit environment
      const envIntersections = this.raycaster.intersectObjects(this.colliderMeshes, false);
      if (envIntersections.length > 0) {
        this.createBulletImpact(envIntersections[0].point, envIntersections[0].normal, 0.05);
      }
    }

    this.emitStateChange();
  }

  private handleEnemyHit(enemy: EnemyInstance, hitPoint: THREE.Vector3, normal: THREE.Vector3, weapon: ReturnType<typeof WEAPONS[WeaponId]>): void {
    let damage = weapon.damage;
    let isKill = false;

    if (weapon.id === 'shotgun') {
      // Shotgun: multiple pellets, each does damage
      damage = weapon.damage * weapon.ammoPerShot; // Simplified: all pellets hit
    }

    enemy.health -= damage;
    this.state.playerStats.shotsHit = (this.state.playerStats.shotsHit || 0) + 1;
    this.state.playerStats.accuracy = calculateAccuracy(this.state.playerStats.shotsHit, this.state.playerStats.shotsFired);

    // Show health bar
    const healthBarBg = enemy.mesh.userData.healthBarBg as THREE.Mesh;
    const healthBarFg = enemy.mesh.userData.healthBarFg as THREE.Mesh;
    if (healthBarBg && healthBarFg) {
      healthBarBg.visible = true;
      healthBarFg.visible = true;
      const healthPct = Math.max(0, enemy.health / enemy.maxHealth);
      healthBarFg.scale.x = healthPct;
      healthBarFg.position.x = (healthPct - 1) * 0.7;
      // Update color based on health
      const mat = healthBarFg.material as THREE.MeshBasicMaterial;
      if (healthPct > 0.6) mat.color.set(0x00ff00);
      else if (healthPct > 0.3) mat.color.set(0xffaa00);
      else mat.color.set(0xff0000);
    }

    // Hit marker callback
    this.cb.onHitMarker?.(hitPoint, damage, false);

    // Hit particles
    this.createHitParticles(hitPoint, normal, enemy.config.color);

    if (enemy.health <= 0) {
      // Enemy killed
      isKill = true;
      enemy.state = 'dead';
      enemy.deathTimer = 2; // seconds before cleanup
      this.state.playerStats.kills += 1;
      this.state.playerStats.score += enemy.config.scoreValue;
      this.state.enemiesRemaining -= 1;
      this.cb.onHitMarker?.(hitPoint, damage, true);
      this.playKillSound();
      this.createDeathEffect(enemy.mesh.position.clone(), enemy.config.color);
    }

    this.emitStateChange();
  }

  private createBulletImpact(position: THREE.Vector3, normal: THREE.Vector3, size: number): void {
    const geometry = new THREE.RingGeometry(size * 0.5, size, 8);
    const material = new THREE.MeshBasicMaterial({
      color: 0x333333,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position).addScaledVector(normal, 0.01);
    mesh.lookAt(position.clone().add(normal));
    mesh.rotation.x += Math.PI / 2;
    this.scene.add(mesh);

    this.bulletImpacts.push({ position, normal, time: 0, size });

    // Cleanup after 10 seconds
    setTimeout(() => {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }, 10000);
  }

  private createHitParticles(position: THREE.Vector3, normal: THREE.Vector3, color: number): void {
    const count = 8;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = position.y;
      positions[i * 3 + 2] = position.z;

      const spread = 0.5;
      velocities[i * 3] = (Math.random() - 0.5) * spread + normal.x * 2;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * spread + normal.y * 2 + Math.random() * 2;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * spread + normal.z * 2;

      sizes[i] = 0.05 + Math.random() * 0.05;

      const c = new THREE.Color(color);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geometry, material);
    particles.userData.life = 0;
    particles.userData.maxLife = 0.5;
    this.scene.add(particles);
    this.particleSystems.push(particles);
  }

  private createDeathEffect(position: THREE.Vector3, color: number): void {
    // Explosion particles
    const count = 30;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = position.y;
      positions[i * 3 + 2] = position.z;

      const phi = Math.random() * Math.PI * 2;
      const theta = Math.random() * Math.PI;
      const speed = 3 + Math.random() * 5;
      velocities[i * 3] = Math.sin(theta) * Math.cos(phi) * speed;
      velocities[i * 3 + 1] = Math.cos(theta) * speed + Math.random() * 3;
      velocities[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * speed;

      sizes[i] = 0.1 + Math.random() * 0.15;

      const c = new THREE.Color(color);
      c.lerp(new THREE.Color(0xffaa00), 0.5);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.2,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geometry, material);
    particles.userData.life = 0;
    particles.userData.maxLife = 1.5;
    particles.userData.isExplosion = true;
    this.scene.add(particles);
    this.particleSystems.push(particles);

    // Shockwave ring
    const ringGeo = new THREE.RingGeometry(0.5, 1, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(position);
    ring.rotation.x = -Math.PI / 2;
    ring.userData.life = 0;
    ring.userData.maxLife = 0.3;
    ring.userData.isRing = true;
    this.scene.add(ring);
    this.particleSystems.push(ring as unknown as THREE.Points);
  }

  private triggerMuzzleFlash(duration: number): void {
    if (this.muzzleFlash) {
      this.muzzleFlash.time = 0;
      this.muzzleFlash.duration = duration;
      const mat = this.muzzleFlash.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 1;
      this.muzzleFlash.mesh.scale.setScalar(1 + Math.random() * 0.5);
    }
  }

  /* ---------------- Reloading ---------------- */

  private startReload(): void {
    if (this.state.reloading || this.state.ammo >= this.state.maxAmmo) return;
    this.state.reloading = true;
    this.state.reloadProgress = 0;
    this.playReloadSound();
    this.emitStateChange();
  }

  /* ---------------- Wave Management ---------------- */

  private startWave(waveNumber: number): void {
    const waveIndex = Math.min(waveNumber - 1, WAVES.length - 1);
    this.waveConfig = WAVES[waveIndex];
    this.state.currentWave = waveNumber;
    this.state.phase = 'playing';
    this.state.waveProgress = 0;
    this.state.enemiesRemaining = 0;
    this.waveSpawnQueue = [];
    this.waveStartTime = performance.now();

    // Build spawn queue
    for (const spawn of this.waveConfig.enemies) {
      for (let i = 0; i < spawn.count; i++) {
        this.waveSpawnQueue.push({
          type: spawn.type,
          count: 1,
          delay: spawn.delay,
          nextSpawn: this.waveStartTime + i * spawn.delay + Math.random() * 500,
        });
      }
      this.state.enemiesRemaining += spawn.count;
    }

    // Sort by spawn time
    this.waveSpawnQueue.sort((a, b) => a.nextSpawn - b.nextSpawn);

    this.emitStateChange();
  }

  private updateWaveSpawning(dt: number, now: number): void {
    if (!this.waveConfig || this.state.phase !== 'playing') return;

    // Spawn enemies
    while (this.waveSpawnQueue.length > 0 && this.waveSpawnQueue[0].nextSpawn <= now) {
      const spawn = this.waveSpawnQueue.shift()!;
      const angle = Math.random() * Math.PI * 2;
      const distance = this.waveConfig.spawnRadius * (0.7 + Math.random() * 0.3);
      const position = new THREE.Vector3(
        Math.cos(angle) * distance,
        spawn.type === 'drone' ? 3 + Math.random() * 4 : 0,
        Math.sin(angle) * distance
      );
      this.spawnEnemy(spawn.type, position);
    }

    // Update wave progress
    const totalSpawns = this.waveConfig.enemies.reduce((sum, s) => sum + s.count, 0);
    const spawned = totalSpawns - this.waveSpawnQueue.length;
    this.state.waveProgress = totalSpawns > 0 ? spawned / totalSpawns : 1;

    // Check wave complete
    if (this.state.enemiesRemaining <= 0 && this.waveSpawnQueue.length === 0) {
      this.completeWave();
    }
  }

  private completeWave(): void {
    this.state.phase = 'waveTransition';
    this.cb.onWaveComplete?.(this.state.currentWave);

    // Bonus score for wave completion
    this.state.playerStats.score += this.state.currentWave * 100;

    // Auto-start next wave after delay
    setTimeout(() => {
      if (!this.destroyed && this.state.phase === 'waveTransition') {
        this.startWave(this.state.currentWave + 1);
      }
    }, 3000);

    this.emitStateChange();
  }

  /* ---------------- Enemy AI ---------------- */

  private updateEnemies(dt: number): void {
    const playerPos = this.camera.position.clone();

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];

      if (enemy.state === 'dead') {
        enemy.deathTimer -= dt;
        // Fade out
        enemy.mesh.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            const mat = obj.material as THREE.Material;
            if (mat && 'transparent' in mat) {
              (mat as THREE.MeshStandardMaterial).opacity = Math.max(0, enemy.deathTimer / 2);
              (mat as THREE.MeshStandardMaterial).transparent = true;
            }
          }
        });
        // Hide health bar
        const healthBarBg = enemy.mesh.userData.healthBarBg as THREE.Mesh;
        const healthBarFg = enemy.mesh.userData.healthBarFg as THREE.Mesh;
        if (healthBarBg) healthBarBg.visible = false;
        if (healthBarFg) healthBarFg.visible = false;

        if (enemy.deathTimer <= 0) {
          this.removeEnemy(i);
        }
        continue;
      }

      const enemyPos = enemy.mesh.position;
      const toPlayer = new THREE.Vector3().subVectors(playerPos, enemyPos);
      const distance = toPlayer.length();
      const config = enemy.config;

      // Update health bar visibility and orientation
      const healthBarBg = enemy.mesh.userData.healthBarBg as THREE.Mesh;
      const healthBarFg = enemy.mesh.userData.healthBarFg as THREE.Mesh;
      if (healthBarBg && healthBarFg && enemy.health < enemy.maxHealth) {
        healthBarBg.visible = true;
        healthBarFg.visible = true;
        healthBarBg.lookAt(playerPos);
        healthBarFg.lookAt(playerPos);
      }

      // Drone rotor animation
      if (enemy.type === 'drone' && enemy.mesh.userData.rotors) {
        for (const rotor of enemy.mesh.userData.rotors) {
          rotor.rotation.z += dt * 30;
        }
      }

      // Walking animation for humanoids
      if (enemy.type !== 'drone' && enemy.mesh.userData.legs) {
        const walkSpeed = enemy.state === 'chasing' ? 8 : 0;
        const walkPhase = performance.now() * 0.005 * walkSpeed;
        for (let j = 0; j < enemy.mesh.userData.legs.length; j++) {
          const leg = enemy.mesh.userData.legs[j];
          leg.rotation.x = Math.sin(walkPhase + j * Math.PI) * 0.5 * (enemy.state === 'chasing' ? 1 : 0);
        }
      }

      // Arm animation
      if (enemy.mesh.userData.arms) {
        for (let j = 0; j < enemy.mesh.userData.arms.length; j++) {
          const arm = enemy.mesh.userData.arms[j];
          arm.rotation.x = -0.3;
        }
      }

      // Gun aim
      if (enemy.mesh.userData.gun) {
        const gun = enemy.mesh.userData.gun;
        const dir = new THREE.Vector3().subVectors(playerPos, gun.getWorldPosition(new THREE.Vector3())).normalize();
        gun.lookAt(gun.getWorldPosition(new THREE.Vector3()).add(dir));
      }

      // AI State machine
      if (enemy.type === 'drone') {
        // Drone: hover and strafe
        if (distance > config.attackRange) {
          enemy.state = 'chasing';
          // Move toward player with some vertical variation
          enemy.targetPosition.lerp(new THREE.Vector3(
            playerPos.x + (Math.random() - 0.5) * 5,
            playerPos.y + (Math.random() - 0.5) * 3,
            playerPos.z + (Math.random() - 0.5) * 5
          ), 0.02);
        } else {
          enemy.state = 'attacking';
          enemy.targetPosition.copy(playerPos);
        }

        // Move toward target
        const toTarget = new THREE.Vector3().subVectors(enemy.targetPosition, enemyPos);
        if (toTarget.length() > 1) {
          toTarget.normalize();
          enemyPos.addScaledVector(toTarget, config.speed * dt);
        }

        // Attack
        if (enemy.state === 'attacking' && now - enemy.lastAttack > config.attackCooldown) {
          this.enemyAttack(enemy);
          enemy.lastAttack = now;
        }
      } else {
        // Humanoid: ground movement
        if (distance > config.attackRange * 1.5) {
          enemy.state = 'chasing';
        } else if (distance > config.attackRange) {
          enemy.state = 'chasing';
        } else {
          enemy.state = 'attacking';
        }

        if (enemy.state === 'chasing') {
          // Move toward player on ground
          toPlayer.y = 0;
          toPlayer.normalize();
          const moveVec = toPlayer.clone().multiplyScalar(config.speed * dt);

          // Simple collision avoidance
          const nextPos = enemyPos.clone().add(moveVec);
          if (this.canMoveTo(nextPos, enemyRadius(config.size))) {
            enemyPos.add(moveVec);
            enemy.mesh.lookAt(new THREE.Vector3(playerPos.x, enemyPos.y, playerPos.z));
          }
        } else if (enemy.state === 'attacking') {
          enemy.mesh.lookAt(new THREE.Vector3(playerPos.x, enemyPos.y, playerPos.z));
          if (now - enemy.lastAttack > config.attackCooldown) {
            this.enemyAttack(enemy);
            enemy.lastAttack = now;
          }
        }
      }

      // Keep enemy on ground (except drones)
      if (enemy.type !== 'drone') {
        enemyPos.y = Math.max(enemyPos.y, config.size * 0.5);
      }
    }
  }

  private canMoveTo(position: THREE.Vector3, radius: number): boolean {
    // Simple collision check with environment
    for (const collider of this.colliderMeshes) {
      if (collider === this.groundMesh) continue;
      const box = new THREE.Box3().setFromObject(collider);
      box.expandByScalar(radius);
      if (box.containsPoint(position)) return false;
    }
    return true;
  }

  private enemyRadius(size: number): number {
    return size * 0.5;
  }

  private enemyAttack(enemy: EnemyInstance): void {
    const playerPos = this.camera.position.clone();
    const enemyPos = enemy.mesh.position;
    const distance = playerPos.distanceTo(enemyPos);

    if (distance <= enemy.config.attackRange) {
      // Hit player
      this.takeDamage(enemy.config.damage, enemyPos);
    } else if (enemy.type === 'drone') {
      // Drone projectile attack
      this.createEnemyProjectile(enemyPos, playerPos, enemy.config.color);
    }
  }

  private createEnemyProjectile(from: THREE.Vector3, to: THREE.Vector3, color: number): void {
    const geometry = new THREE.SphereGeometry(0.08, 8, 6);
    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 1,
      emissive: color,
      emissiveIntensity: 1,
    });
    const projectile = new THREE.Mesh(geometry, material);
    projectile.position.copy(from);
    projectile.userData.velocity = new THREE.Vector3().subVectors(to, from).normalize().multiplyScalar(25);
    projectile.userData.life = 0;
    projectile.userData.damage = 10;
    this.scene.add(projectile);
    this.particleSystems.push(projectile as unknown as THREE.Points);
  }

  /* ---------------- Player Damage ---------------- */

  private takeDamage(amount: number, sourcePosition: THREE.Vector3): void {
    if (this.state.phase !== 'playing') return;

    this.state.playerStats.health = Math.max(0, this.state.playerStats.health - amount);
    this.cb.onDamageTaken?.(amount, sourcePosition);

    // Screen shake / visual feedback would go here

    if (this.state.playerStats.health <= 0) {
      this.gameOver();
    }

    this.emitStateChange();
  }

  private gameOver(): void {
    this.state.phase = 'gameover';
    this.cb.onGameOver?.(this.state.playerStats);
    this.emitStateChange();
  }

  /* ---------------- Input Handling ---------------- */

  private setupInput(): void {
    // Keyboard
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));

    // Mouse
    this.container.addEventListener('mousedown', (e) => this.onMouseDown(e));
    window.addEventListener('mouseup', (e) => this.onMouseUp(e));
    this.container.addEventListener('mousemove', (e) => this.onMouseMove(e));

    // Pointer lock
    this.container.addEventListener('click', () => this.requestPointerLock());

    // Context menu prevention
    this.container.addEventListener('contextmenu', (e) => e.preventDefault());

    // Weapon switching
    window.addEventListener('keydown', (e) => {
      if (e.key >= '1' && e.key <= '3') {
        const weaponIds: WeaponId[] = ['pistol', 'rifle', 'shotgun'];
        const index = parseInt(e.key) - 1;
        if (index < weaponIds.length) {
          this.switchWeapon(weaponIds[index]);
        }
      }
      if (e.key === 'r') this.startReload();
      if (e.key === 'Escape') this.togglePause();
    });
  }

  private onKeyDown(e: KeyboardEvent): void {
    this.keys.add(e.code);
    switch (e.code) {
      case 'KeyW': this.moveForward = true; break;
      case 'KeyS': this.moveBackward = true; break;
      case 'KeyA': this.moveLeft = true; break;
      case 'KeyD': this.moveRight = true; break;
      case 'Space': this.jump(); break;
      case 'ShiftLeft': this.isSprinting = true; break;
    }
  }

  private onKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.code);
    switch (e.code) {
      case 'KeyW': this.moveForward = false; break;
      case 'KeyS': this.moveBackward = false; break;
      case 'KeyA': this.moveLeft = false; break;
      case 'KeyD': this.moveRight = false; break;
      case 'ShiftLeft': this.isSprinting = false; break;
    }
  }

  private onMouseDown(e: MouseEvent): void {
    if (e.button === 0 && this.pointerLocked) {
      this.mouseDown = true;
    }
  }

  private onMouseUp(e: MouseEvent): void {
    if (e.button === 0) {
      this.mouseDown = false;
    }
  }

  private onMouseMove(e: MouseEvent): void {
    if (!this.pointerLocked) return;
    this.yaw -= e.movementX * this.sensitivity;
    this.pitch -= e.movementY * this.sensitivity;
    this.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.pitch));
  }

  private requestPointerLock(): void {
    if (this.state.phase === 'playing' || this.state.phase === 'paused') {
      this.renderer.domElement.requestPointerLock();
    }
  }

  private onPointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
  };

  private jump(): void {
    if (this.canJump && this.state.phase === 'playing') {
      this.playerVelocity.y = this.jumpVelocity;
      this.canJump = false;
    }
  }

  private togglePause(): void {
    if (this.state.phase === 'playing') {
      this.state.phase = 'paused';
      document.exitPointerLock();
    } else if (this.state.phase === 'paused') {
      this.state.phase = 'playing';
      this.requestPointerLock();
    }
    this.emitStateChange();
  }

  private switchWeapon(weaponId: WeaponId): void {
    if (this.state.weaponId === weaponId) return;
    this.state.weaponId = weaponId;
    const weapon = WEAPONS[weaponId];
    this.state.maxAmmo = weapon.maxAmmo;
    this.state.ammo = weapon.maxAmmo;
    this.state.reloading = false;
    this.rebuildWeapon();
    this.emitStateChange();
  }

  private rebuildWeapon(): void {
    if (this.weaponMesh) {
      this.weaponGroup.remove(this.weaponMesh);
      this.weaponMesh.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
    }

    // Try GLB model first
    const glbModel = this.getWeaponModel(this.state.weaponId);
    if (glbModel) {
      glbModel.scale.setScalar(0.5);
      glbModel.position.set(0.3, -0.25, -0.4);
      glbModel.rotation.y = -0.15;
      this.weaponMesh = glbModel;
    } else {
      this.buildWeapon();
      return;
    }

    this.weaponGroup.add(this.weaponMesh);
  }

  /* ---------------- Audio ---------------- */

  private ensureAudio(): void {
    if (this.audioCtx || this.muted) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) this.audioCtx = new AC();
    } catch {
      this.audioCtx = null;
    }
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.1, delay = 0): void {
    if (!this.audioCtx || this.muted) return;
    try {
      const ctx = this.audioCtx;
      if (ctx.state === 'suspended') void ctx.resume();
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(volume, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    } catch { /* silent */ }
  }

  private playShootSound(weaponId: WeaponId): void {
    this.ensureAudio();
    switch (weaponId) {
      case 'pistol':
        this.playTone(800, 0.1, 'square', 0.15);
        this.playTone(400, 0.15, 'sawtooth', 0.08, 0.02);
        break;
      case 'rifle':
        this.playTone(600, 0.08, 'square', 0.12);
        this.playTone(300, 0.1, 'sawtooth', 0.06, 0.01);
        break;
      case 'shotgun':
        this.playTone(200, 0.2, 'sawtooth', 0.2);
        this.playTone(100, 0.3, 'triangle', 0.15, 0.02);
        break;
    }
  }

  private playReloadSound(): void {
    this.ensureAudio();
    this.playTone(300, 0.1, 'triangle', 0.1);
    this.playTone(200, 0.1, 'triangle', 0.08, 0.12);
    this.playTone(400, 0.08, 'sine', 0.1, 0.25);
  }

  private playKillSound(): void {
    this.ensureAudio();
    this.playTone(880, 0.1, 'sine', 0.1);
    this.playTone(1320, 0.15, 'sine', 0.08, 0.05);
  }

  /* ---------------- Public API ---------------- */

  getState(): GameState {
    return { ...this.state };
  }

  startGame(): void {
    this.state = {
      phase: 'playing',
      playerStats: { ...INITIAL_PLAYER_STATS },
      currentWave: 1,
      waveProgress: 0,
      enemiesRemaining: 0,
      weaponId: 'rifle',
      ammo: WEAPONS.rifle.maxAmmo,
      maxAmmo: WEAPONS.rifle.maxAmmo,
      reloading: false,
      reloadProgress: 0,
      gameTime: 0,
    };
    this.enemies.forEach((_, i) => this.removeEnemy(i));
    this.enemies = [];
    this.weaponGroup.visible = true;
    this.startWave(1);
    this.requestPointerLock();
    this.emitStateChange();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  setSensitivity(value: number): void {
    this.sensitivity = value;
  }

  // Touch input setters (called from Preact component)
  setTouchMove(move: { x: number; y: number } | null): void {
    this.touchMove = move;
  }

  setTouchAim(aim: { x: number; y: number } | null): void {
    this.touchAim = aim;
  }

  setTouchShooting(shooting: boolean): void {
    this.touchShooting = shooting;
  }

  setTouchJump(jump: boolean): void {
    this.touchJump = jump;
  }

  setTouchReload(reload: boolean): void {
    this.touchReload = reload;
    if (reload) this.startReload();
  }

  setTouchWeaponSwitch(weaponId: WeaponId | null): void {
    this.touchWeaponSwitch = weaponId;
    if (weaponId) this.switchWeapon(weaponId);
  }

  destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    if (this.resizeObs) this.resizeObs.disconnect();
    this.resizeObs = null;

    // Clean up scene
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
      try { void this.audioCtx.close(); } catch { /* already closed */ }
      this.audioCtx = null;
    }

    // Remove event listeners
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
  }

  /* ---------------- Main Loop ---------------- */

  private handleResize(): void {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w <= 0 || h <= 0) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private loop = (): void => {
    if (this.destroyed) return;
    this.raf = requestAnimationFrame(this.loop);
    const nowMs = performance.now();
    const rawDt = this.lastFrameMs > 0 ? (nowMs - this.lastFrameMs) / 1000 : 0;
    this.lastFrameMs = nowMs;
    const dt = Math.min(0.05, Math.max(0, Number.isFinite(rawDt) ? rawDt : 0));

    if (this.state.phase === 'playing') {
      this.update(dt, nowMs);
    } else if (this.state.phase === 'waveTransition') {
      this.updateWaveSpawning(dt, nowMs);
    }

    this.renderer.render(this.scene, this.camera);
  };

  private update(dt: number, nowMs: number): void {
    this.state.gameTime += dt;

    // Update wave spawning
    this.updateWaveSpawning(dt, nowMs);

    // Update enemies
    this.updateEnemies(dt);

    // Update player movement
    this.updatePlayerMovement(dt);

    // Update weapon bobbing
    this.updateWeaponBob(dt);

    // Update recoil recovery
    this.updateRecoil(dt);

    // Update muzzle flash
    this.updateMuzzleFlash(dt);

    // Update bullet impacts
    this.updateBulletImpacts(dt);

    // Update particle systems
    this.updateParticles(dt);

    // Update reload
    if (this.state.reloading) {
      const weapon = WEAPONS[this.state.weaponId];
      this.state.reloadProgress += dt * 1000 / weapon.reloadTime;
      if (this.state.reloadProgress >= 1) {
        this.state.reloading = false;
        this.state.ammo = this.state.maxAmmo;
        this.state.reloadProgress = 0;
        this.playReloadSound();
      }
      this.emitStateChange();
    }

    // Continuous fire
    if (this.mouseDown) {
      this.shoot();
    }

    this.emitStateChange();
  }

  private updatePlayerMovement(dt: number): void {
    // Ground check
    const rayDown = new THREE.Raycaster(this.camera.position, new THREE.Vector3(0, -1, 0), 0, this.playerHeight + 0.2);
    const groundHits = rayDown.intersectObjects(this.colliderMeshes, false);
    this.canJump = groundHits.length > 0 && groundHits[0].distance <= this.playerHeight + 0.15;

    // Apply gravity
    this.playerVelocity.y -= this.gravity * dt;

    // Touch jump
    if (this.touchJump && this.canJump) {
      this.playerVelocity.y = this.jumpVelocity;
      this.canJump = false;
    }

    // Touch reload
    if (this.touchReload) {
      this.startReload();
      this.touchReload = false;
    }

    // Touch weapon switch
    if (this.touchWeaponSwitch) {
      this.switchWeapon(this.touchWeaponSwitch);
      this.touchWeaponSwitch = null;
    }

    // Movement input - touch takes priority over keyboard
    const moveSpeed = this.moveSpeed * (this.isSprinting ? this.sprintMultiplier : 1);
    this.playerDirection.set(0, 0, 0);

    if (this.touchMove) {
      // Touch movement: x = strafe, y = forward/backward
      this.playerDirection.x = this.touchMove.x;
      this.playerDirection.z = -this.touchMove.y; // Negative because touch up = forward
    } else {
      // Keyboard movement
      if (this.moveForward) this.playerDirection.z -= 1;
      if (this.moveBackward) this.playerDirection.z += 1;
      if (this.moveLeft) this.playerDirection.x -= 1;
      if (this.moveRight) this.playerDirection.x += 1;
    }
    this.playerDirection.normalize();

    // Apply movement relative to camera yaw
    const moveX = this.playerDirection.x * Math.cos(this.yaw) - this.playerDirection.z * Math.sin(this.yaw);
    const moveZ = this.playerDirection.x * Math.sin(this.yaw) + this.playerDirection.z * Math.cos(this.yaw);

    // Horizontal velocity
    this.playerVelocity.x = moveX * moveSpeed;
    this.playerVelocity.z = moveZ * moveSpeed;

    // Apply velocity
    const nextPos = this.camera.position.clone().addScaledVector(this.playerVelocity, dt);

    // Collision detection (simple sphere cast)
    if (this.canMoveTo(nextPos, this.playerRadius)) {
      this.camera.position.copy(nextPos);
    } else {
      // Try X only
      const tryX = this.camera.position.clone();
      tryX.x = nextPos.x;
      if (this.canMoveTo(tryX, this.playerRadius)) {
        this.camera.position.x = tryX.x;
      }
      // Try Z only
      const tryZ = this.camera.position.clone();
      tryZ.z = nextPos.z;
      if (this.canMoveTo(tryZ, this.playerRadius)) {
        this.camera.position.z = tryZ.z;
      }
    }

    // Vertical movement
    const nextY = this.camera.position.y + this.playerVelocity.y * dt;
    if (nextY >= this.playerHeight) {
      this.camera.position.y = nextY;
    } else {
      this.camera.position.y = this.playerHeight;
      this.playerVelocity.y = 0;
    }

    // Camera rotation - touch aim takes priority over mouse
    if (this.touchAim) {
      this.yaw -= this.touchAim.x;
      this.pitch -= this.touchAim.y;
      this.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.pitch));
      this.touchAim = null; // Consume the aim delta
    }

    // Touch shooting
    if (this.touchShooting) {
      this.shoot();
    }

    // Update camera rotation
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');

    // Update sky position to follow camera
    if (this.skyMesh) {
      this.skyMesh.position.set(this.camera.position.x, 0, this.camera.position.z);
    }
  }

  private updateWeaponBob(dt: number): void {
    if (!this.weaponMesh) return;

    const speed = new THREE.Vector2(this.playerVelocity.x, this.playerVelocity.z).length();
    const isMoving = speed > 0.1 && this.canJump;

    if (isMoving) {
      this.bobPhase += dt * 10 * (this.isSprinting ? 1.5 : 1);
      this.bobOffset = Math.sin(this.bobPhase) * 0.02 * (speed / this.moveSpeed);
      const sideOffset = Math.cos(this.bobPhase) * 0.01 * (speed / this.moveSpeed);

      this.weaponMesh.position.y = -0.25 + this.bobOffset;
      this.weaponMesh.position.x = 0.3 + sideOffset;
    } else {
      this.bobPhase = 0;
      this.bobOffset = 0;
      this.weaponMesh.position.y = -0.25;
      this.weaponMesh.position.x = 0.3;
    }
  }

  private updateRecoil(dt: number): void {
    if (this.recoilRecovery > 0) {
      this.recoilRecovery -= dt * 5;
      this.recoilOffset.x *= 0.9;
      this.recoilOffset.y *= 0.9;

      // Apply recoil to camera
      this.pitch -= this.recoilOffset.y;
      this.yaw += this.recoilOffset.x;
      this.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.pitch));
    }
  }

  private updateMuzzleFlash(dt: number): void {
    if (this.muzzleFlash && this.muzzleFlash.time < this.muzzleFlash.duration) {
      this.muzzleFlash.time += dt * 1000;
      const progress = this.muzzleFlash.time / this.muzzleFlash.duration;
      const mat = this.muzzleFlash.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 1 - progress;
      this.muzzleFlash.mesh.scale.setScalar(1 + progress * 2);
    } else if (this.muzzleFlash) {
      const mat = this.muzzleFlash.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0;
    }
  }

  private updateBulletImpacts(dt: number): void {
    for (let i = this.bulletImpacts.length - 1; i >= 0; i--) {
      const impact = this.bulletImpacts[i];
      impact.time += dt;
      if (impact.time > 10) {
        this.bulletImpacts.splice(i, 1);
      }
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particleSystems.length - 1; i >= 0; i--) {
      const system = this.particleSystems[i];
      const life = (system.userData.life || 0) + dt;
      system.userData.life = life;
      const maxLife = system.userData.maxLife || 1;

      if (system instanceof THREE.Points && system.geometry.attributes.position) {
        const positions = system.geometry.attributes.position.array as Float32Array;
        const velocities = system.geometry.attributes.velocity?.array as Float32Array | undefined;
        const count = positions.length / 3;

        if (velocities) {
          for (let j = 0; j < count; j++) {
            positions[j * 3] += velocities[j * 3] * dt;
            positions[j * 3 + 1] += velocities[j * 3 + 1] * dt;
            positions[j * 3 + 2] += velocities[j * 3 + 2] * dt;
            // Gravity
            velocities[j * 3 + 1] -= 9.8 * dt * (system.userData.isExplosion ? 0.5 : 1);
            // Drag
            velocities[j * 3] *= 0.98;
            velocities[j * 3 + 1] *= 0.98;
            velocities[j * 3 + 2] *= 0.98;
          }
          system.geometry.attributes.position.needsUpdate = true;
        }

        // Fade out
        const mat = system.material as THREE.PointsMaterial;
        if (mat) {
          mat.opacity = Math.max(0, 1 - life / maxLife);
          mat.size = (system.geometry.attributes.size.array[0] || 0.1) * (1 - life / maxLife * 0.5);
        }
      } else if (system.userData.isRing) {
        // Expanding ring
        const scale = 1 + life * 5;
        system.scale.setScalar(scale);
        const mat = system.material as THREE.MeshBasicMaterial;
        if (mat) mat.opacity = Math.max(0, 0.6 - life * 2);
      } else if (system instanceof THREE.Mesh) {
        // Projectile
        const vel = system.userData.velocity as THREE.Vector3;
        if (vel) {
          system.position.addScaledVector(vel, dt);
          vel.y -= 9.8 * dt;
        }
      }

      if (life > maxLife) {
        this.scene.remove(system);
        if (system.geometry) system.geometry.dispose();
        const mat = system.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
        this.particleSystems.splice(i, 1);
      }
    }
  }

  private emitStateChange(): void {
    this.cb.onStateChange?.(this.getState());
  }
}

export function createFPSScene(container: HTMLElement, callbacks: FPSSceneCallbacks): FPSScene {
  return new FPSScene(container, callbacks);
}