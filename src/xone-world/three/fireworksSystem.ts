import * as THREE from 'three';
import type { SkyPresetId } from '../core/types';

type FireworksPaletteMode = 'aurora' | 'festival';
type BurstPattern = 'chrysanthemum' | 'lotus_ring' | 'willow';

interface RocketShell {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  targetY: number;
  trailTimer: number;
  primaryColor: THREE.Color;
  secondaryColor: THREE.Color;
  pattern: BurstPattern;
}

const MAX_PARTICLES = 960;
const MAX_ROCKETS = 6;
const GRAVITY = 5.4;

const AURORA_HEX_PALETTE = [
  '#10b981', // XONE Emerald
  '#34d399', // Luminous Mint
  '#38bdf8', // Electric Cyan
  '#c084fc', // Aurora Violet
  '#facc15', // Heritage Gold
  '#fb7185', // Bright Rose
];

const FESTIVAL_HEX_PALETTE = [
  '#facc15', // Heritage Gold
  '#fde047', // Sun Gold
  '#ef4444', // Festival Crimson
  '#f97316', // Warm Vermilion
  '#f472b6', // Lotus Pink
  '#34d399', // Jade Accent
];

const _tmpColor = new THREE.Color();

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.22, 'rgba(255, 252, 230, 0.95)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.42)');
    grad.addColorStop(0.8, 'rgba(255, 255, 255, 0.08)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Pooled, zero-GC 3D Night-Sky Fireworks system.
 * Activates automatically in "Đêm Cực Quang XONE" (xone_aurora_night)
 * and "Đêm Lễ Hội Đèn Trời" (sky_lantern_festival).
 */
export class FireworksSystem {
  public readonly group = new THREE.Group();

  private enabled = false;
  private paletteMode: FireworksPaletteMode = 'aurora';
  private launchCooldown = 0.2;
  private pendingSalvoCount = 0;

  // Pooled particle arrays
  private positions = new Float32Array(MAX_PARTICLES * 3);
  private colors = new Float32Array(MAX_PARTICLES * 3);
  private velX = new Float32Array(MAX_PARTICLES);
  private velY = new Float32Array(MAX_PARTICLES);
  private velZ = new Float32Array(MAX_PARTICLES);
  private baseR = new Float32Array(MAX_PARTICLES);
  private baseG = new Float32Array(MAX_PARTICLES);
  private baseB = new Float32Array(MAX_PARTICLES);
  private life = new Float32Array(MAX_PARTICLES);
  private maxLife = new Float32Array(MAX_PARTICLES);
  private drag = new Float32Array(MAX_PARTICLES);
  private gravScale = new Float32Array(MAX_PARTICLES);
  private twinkle = new Float32Array(MAX_PARTICLES);
  private particleCursor = 0;
  private activeParticleCount = 0;

  private rockets: RocketShell[] = [];

  private geometry: THREE.BufferGeometry;
  private material: THREE.PointsMaterial;
  private spriteTexture: THREE.CanvasTexture;
  private points: THREE.Points;
  private flashLight: THREE.PointLight;

  constructor() {
    this.group.name = 'xone_night_fireworks';
    this.group.visible = false;

    // Move unused particles safely below water plane
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      this.positions[i * 3 + 1] = -999;
      this.life[i] = 0;
    }

    for (let i = 0; i < MAX_ROCKETS; i += 1) {
      this.rockets.push({
        active: false,
        x: 0,
        y: -99,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        targetY: 16,
        trailTimer: 0,
        primaryColor: new THREE.Color('#10b981'),
        secondaryColor: new THREE.Color('#facc15'),
        pattern: 'chrysanthemum',
      });
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    this.spriteTexture = createGlowSpriteTexture();
    this.material = new THREE.PointsMaterial({
      size: 0.78,
      map: this.spriteTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 14;
    this.group.add(this.points);

    this.flashLight = new THREE.PointLight('#facc15', 0, 56, 1.5);
    this.flashLight.position.set(0, 16, -18);
    this.group.add(this.flashLight);
  }

  public setSkyPreset(skyPreset: SkyPresetId): void {
    const shouldEnable =
      skyPreset === 'xone_aurora_night' || skyPreset === 'sky_lantern_festival';
    const nextPalette: FireworksPaletteMode =
      skyPreset === 'sky_lantern_festival' ? 'festival' : 'aurora';

    const wasEnabled = this.enabled;
    const paletteChanged = this.paletteMode !== nextPalette;
    this.enabled = shouldEnable;
    this.paletteMode = nextPalette;

    if (shouldEnable) {
      this.group.visible = true;
      if (!wasEnabled || paletteChanged) {
        // Trigger an immediate celebratory welcome salvo on mode switch
        this.pendingSalvoCount = 2;
        this.launchCooldown = 0.08;
      }
    } else {
      this.pendingSalvoCount = 0;
    }
  }

  /**
   * Launches an on-demand celebratory salvo (works in any sky mode, then fades out cleanly).
   */
  public launchSalvo(count = 3): void {
    this.group.visible = true;
    this.pendingSalvoCount = Math.min(MAX_ROCKETS, this.pendingSalvoCount + Math.max(1, count));
    this.launchCooldown = Math.min(this.launchCooldown, 0.04);
  }

  private pickRandomHex(): string {
    const palette =
      this.paletteMode === 'festival' ? FESTIVAL_HEX_PALETTE : AURORA_HEX_PALETTE;
    return palette[Math.floor(Math.random() * palette.length)] ?? '#facc15';
  }

  private allocateParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    r: number,
    g: number,
    b: number,
    duration: number,
    dragFactor: number,
    gravityFactor: number,
  ): void {
    const idx = this.particleCursor;
    this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;

    const i3 = idx * 3;
    this.positions[i3] = x;
    this.positions[i3 + 1] = y;
    this.positions[i3 + 2] = z;

    this.velX[idx] = vx;
    this.velY[idx] = vy;
    this.velZ[idx] = vz;

    this.baseR[idx] = r;
    this.baseG[idx] = g;
    this.baseB[idx] = b;

    this.colors[i3] = r;
    this.colors[i3 + 1] = g;
    this.colors[i3 + 2] = b;

    this.life[idx] = duration;
    this.maxLife[idx] = duration;
    this.drag[idx] = dragFactor;
    this.gravScale[idx] = gravityFactor;
    this.twinkle[idx] = Math.random() * Math.PI * 2;
  }

  private launchRocket(): void {
    const shell = this.rockets.find((r) => !r.active);
    if (!shell) return;

    // Launch from scenic perimeter arcs around the island so bursts frame the sky behind/above the island
    const angle = Math.random() * Math.PI * 2;
    const radius = 16 + Math.random() * 14;
    shell.active = true;
    shell.x = Math.cos(angle) * radius;
    shell.y = 0.8;
    shell.z = Math.sin(angle) * radius;

    // Aim subtly inward and high into the night sky
    const driftInward = -0.06 - Math.random() * 0.08;
    shell.vx = shell.x * driftInward + (Math.random() - 0.5) * 1.4;
    shell.vz = shell.z * driftInward + (Math.random() - 0.5) * 1.4;
    shell.vy = 13.5 + Math.random() * 4.2;
    shell.targetY = 12.5 + Math.random() * 8.5;
    shell.trailTimer = 0;

    shell.primaryColor.set(this.pickRandomHex());
    shell.secondaryColor.set(this.pickRandomHex());
    const roll = Math.random();
    shell.pattern = roll < 0.45 ? 'chrysanthemum' : roll < 0.78 ? 'lotus_ring' : 'willow';
  }

  private detonateRocket(shell: RocketShell, isBatterySaver: boolean): void {
    shell.active = false;

    // Trigger dynamic flash light at detonation apex
    this.flashLight.position.set(shell.x, shell.y, shell.z);
    this.flashLight.color.copy(shell.primaryColor);
    this.flashLight.intensity = 9.5;

    const count = isBatterySaver ? 44 : 84;
    const pCol = shell.primaryColor;
    const sCol = shell.secondaryColor;

    if (shell.pattern === 'chrysanthemum') {
      // Uniform 3D spherical burst with golden-ratio spiral distribution
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i += 1) {
        const yUnit = 1 - (i / Math.max(1, count - 1)) * 2;
        const radial = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
        const theta = goldenAngle * i;
        const speed = 5.4 + Math.random() * 3.4;

        const useSecondary = i % 3 === 0;
        const c = useSecondary ? sCol : pCol;
        this.allocateParticle(
          shell.x,
          shell.y,
          shell.z,
          Math.cos(theta) * radial * speed,
          yUnit * speed,
          Math.sin(theta) * radial * speed,
          Math.min(1.3, c.r * 1.25),
          Math.min(1.3, c.g * 1.25),
          Math.min(1.3, c.b * 1.25),
          1.45 + Math.random() * 0.75,
          0.955,
          0.55,
        );
      }
    } else if (shell.pattern === 'lotus_ring') {
      // Tilted dual-ring lotus halo + sparkling core
      const tiltX = (Math.random() - 0.5) * 1.15;
      const tiltZ = (Math.random() - 0.5) * 1.15;
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const cosZ = Math.cos(tiltZ);
      const sinZ = Math.sin(tiltZ);

      const outerCount = Math.floor(count * 0.65);
      const innerCount = count - outerCount;

      for (let i = 0; i < outerCount; i += 1) {
        const a = (i / outerCount) * Math.PI * 2;
        const speed = 7.4 + (Math.random() - 0.5) * 0.8;
        const lx = Math.cos(a) * speed;
        const ly = (Math.random() - 0.5) * 0.6;
        const lz = Math.sin(a) * speed;

        // Apply tilt rotation
        const y1 = ly * cosX - lz * sinX;
        const z1 = ly * sinX + lz * cosX;
        const x2 = lx * cosZ - y1 * sinZ;
        const y2 = lx * sinZ + y1 * cosZ;

        this.allocateParticle(
          shell.x,
          shell.y,
          shell.z,
          x2,
          y2,
          z1,
          Math.min(1.3, pCol.r * 1.28),
          Math.min(1.3, pCol.g * 1.28),
          Math.min(1.3, pCol.b * 1.28),
          1.55 + Math.random() * 0.6,
          0.952,
          0.45,
        );
      }

      for (let i = 0; i < innerCount; i += 1) {
        const a = (i / innerCount) * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI;
        const speed = 3.2 + Math.random() * 1.5;
        this.allocateParticle(
          shell.x,
          shell.y,
          shell.z,
          Math.cos(a) * Math.cos(phi) * speed,
          Math.sin(phi) * speed,
          Math.sin(a) * Math.cos(phi) * speed,
          Math.min(1.3, sCol.r * 1.3),
          Math.min(1.3, sCol.g * 1.3),
          Math.min(1.3, sCol.b * 1.3),
          1.25 + Math.random() * 0.55,
          0.958,
          0.48,
        );
      }
    } else {
      // Willow golden cascade — graceful high-drag drooping trails
      _tmpColor.set('#fde047').lerp(pCol, 0.38);
      for (let i = 0; i < count; i += 1) {
        const u = Math.random() * 2 - 1;
        const theta = Math.random() * Math.PI * 2;
        const radial = Math.sqrt(Math.max(0, 1 - u * u));
        const speed = 4.2 + Math.random() * 3.8;
        this.allocateParticle(
          shell.x,
          shell.y,
          shell.z,
          Math.cos(theta) * radial * speed,
          u * speed + 1.2,
          Math.sin(theta) * radial * speed,
          Math.min(1.35, _tmpColor.r * 1.3),
          Math.min(1.35, _tmpColor.g * 1.28),
          Math.min(1.35, _tmpColor.b * 1.2),
          2.05 + Math.random() * 0.85,
          0.94,
          0.78,
        );
      }
    }
  }

  public update(
    delta: number,
    elapsed: number,
    audioEnergy: number,
    isBatterySaver: boolean,
  ): void {
    const hasActiveRocket = this.rockets.some((r) => r.active);
    if (
      !this.enabled &&
      this.pendingSalvoCount === 0 &&
      !hasActiveRocket &&
      this.activeParticleCount === 0 &&
      this.flashLight.intensity < 0.05
    ) {
      if (this.group.visible) {
        this.group.visible = false;
      }
      return;
    }

    // 1. Spawn rockets on cadence while enabled or while an on-demand salvo is queued
    if (this.enabled || this.pendingSalvoCount > 0) {
      this.launchCooldown -= delta;
      if (this.launchCooldown <= 0) {
        this.launchRocket();
        if (this.pendingSalvoCount > 0) {
          this.pendingSalvoCount -= 1;
          this.launchCooldown = 0.28;
        } else if (this.enabled) {
          const baseMin = isBatterySaver ? 1.85 : this.paletteMode === 'festival' ? 0.95 : 1.2;
          const energySpeedup = Math.min(0.35, audioEnergy * 0.45);
          this.launchCooldown = Math.max(0.65, baseMin - energySpeedup + Math.random() * 1.05);
        }
      }
    }

    // 2. Update rising rockets and emit launch sparks
    for (let i = 0; i < this.rockets.length; i += 1) {
      const r = this.rockets[i];
      if (!r.active) continue;

      r.x += r.vx * delta;
      r.y += r.vy * delta;
      r.z += r.vz * delta;
      r.vy -= GRAVITY * 0.48 * delta;

      r.trailTimer -= delta;
      if (r.trailTimer <= 0) {
        r.trailTimer = isBatterySaver ? 0.055 : 0.028;
        this.allocateParticle(
          r.x + (Math.random() - 0.5) * 0.16,
          r.y,
          r.z + (Math.random() - 0.5) * 0.16,
          -r.vx * 0.12 + (Math.random() - 0.5) * 0.45,
          -1.1 - Math.random() * 0.7,
          -r.vz * 0.12 + (Math.random() - 0.5) * 0.45,
          1.15,
          0.92,
          0.52,
          0.36 + Math.random() * 0.18,
          0.95,
          0.25,
        );
      }

      if (r.y >= r.targetY || r.vy <= 1.2) {
        this.detonateRocket(r, isBatterySaver);
      }
    }

    // 3. Simulate pooled burst particles (frame-rate independent damping)
    const dragPow = delta * 60;
    let alive = 0;

    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      const rem = this.life[i];
      if (rem <= 0) continue;

      const nextLife = rem - delta;
      const i3 = i * 3;

      if (nextLife <= 0) {
        this.life[i] = 0;
        this.positions[i3 + 1] = -999;
        this.colors[i3] = 0;
        this.colors[i3 + 1] = 0;
        this.colors[i3 + 2] = 0;
        continue;
      }

      this.life[i] = nextLife;
      alive += 1;

      const damp = Math.pow(this.drag[i], dragPow);
      this.velX[i] *= damp;
      this.velY[i] = this.velY[i] * damp - GRAVITY * this.gravScale[i] * delta;
      this.velZ[i] *= damp;

      this.positions[i3] += this.velX[i] * delta;
      this.positions[i3 + 1] += this.velY[i] * delta;
      this.positions[i3 + 2] += this.velZ[i] * delta;

      // Smooth fade-out + delicate end-of-life sparkle shimmer
      const ratio = nextLife / Math.max(0.01, this.maxLife[i]);
      const fade = ratio * ratio;
      const sparkle =
        ratio < 0.45 ? 0.68 + 0.32 * Math.sin(elapsed * 26 + this.twinkle[i]) : 1.0;
      const brightness = fade * sparkle;

      this.colors[i3] = this.baseR[i] * brightness;
      this.colors[i3 + 1] = this.baseG[i] * brightness;
      this.colors[i3 + 2] = this.baseB[i] * brightness;
    }

    this.activeParticleCount = alive;

    // 4. Decay burst flash point light smoothly
    if (this.flashLight.intensity > 0.01) {
      this.flashLight.intensity = THREE.MathUtils.damp(this.flashLight.intensity, 0, 5.2, delta);
    } else {
      this.flashLight.intensity = 0;
    }

    const posAttr = this.geometry.attributes.position as THREE.BufferAttribute;
    const colAttr = this.geometry.attributes.color as THREE.BufferAttribute;
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.spriteTexture.dispose();
    this.group.clear();
  }
}
