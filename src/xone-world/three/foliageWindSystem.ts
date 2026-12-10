import * as THREE from 'three';
import type { WeatherMode } from '../core/types';

export interface SwayNodeRegistration {
  object: THREE.Object3D;
  amplitude: number;
  speed: number;
  phaseOffset: number;
  baseRotX: number;
  baseRotZ: number;
  isLantern?: boolean;
}

export interface MultiSegmentStalkRegistration {
  segments: THREE.Object3D[];
  amplitude: number;
  speed: number;
  phaseOffset: number;
}

interface WeatherParticleData {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  phase: number;
  scale: number;
}

interface RainRipple {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
}

interface SkyLantern {
  group: THREE.Group;
  x: number;
  y: number;
  z: number;
  riseSpeed: number;
  phase: number;
}

const _dummy = new THREE.Object3D();

/**
 * Reusable Foliage Wind & Weather Atmosphere System.
 * Applies multi-frequency organic wind sway to trees, multi-segment bamboo, flowers,
 * lotus leaves, and hanging lanterns, plus drives petals, fireflies, drizzle+ripples,
 * and floating festival sky lanterns with zero per-frame allocations.
 */
export class FoliageWindSystem {
  public readonly effectsGroup = new THREE.Group();

  private swayNodes: SwayNodeRegistration[] = [];
  private multiSegmentStalks: MultiSegmentStalkRegistration[] = [];

  private windStrength = 0.45;
  private weatherMode: WeatherMode = 'fireflies';
  private showSkyLanterns = false;

  // Weather particle instanced mesh (reused across rain / petals / fireflies)
  private readonly particleCount = 150;
  private particleInst: THREE.InstancedMesh;
  private particleMat: THREE.MeshBasicMaterial;
  private particleData: WeatherParticleData[] = [];

  // Drizzle water ripple rings
  private rainRipples: RainRipple[] = [];
  private rippleSpawnCooldown = 0;

  // Floating festival sky lanterns
  private skyLanternsGroup = new THREE.Group();
  private skyLanterns: SkyLantern[] = [];

  constructor() {
    // Generic faceted diamond/petal sprite geometry shared across weather modes
    const geo = new THREE.OctahedronGeometry(0.065, 0);
    this.particleMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.particleInst = new THREE.InstancedMesh(geo, this.particleMat, this.particleCount);
    this.particleInst.frustumCulled = false;

    const cGold = new THREE.Color('#fde047');
    const cBlossom = new THREE.Color('#fda4af');
    const cEmerald = new THREE.Color('#6ee7b7');

    for (let i = 0; i < this.particleCount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 2 + Math.random() * 14.5;
      this.particleData.push({
        x: Math.cos(angle) * dist,
        y: 0.5 + Math.random() * 10.5,
        z: Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.35 - Math.random() * 0.35,
        vz: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
        scale: 0.65 + Math.random() * 0.75,
      });

      this.particleInst.setColorAt(
        i,
        i % 3 === 0 ? cGold : i % 3 === 1 ? cBlossom : cEmerald,
      );
    }
    if (this.particleInst.instanceColor) {
      this.particleInst.instanceColor.needsUpdate = true;
    }
    this.effectsGroup.add(this.particleInst);

    // Pre-allocate 12 drizzle splash ripple rings on water surface
    const rippleGeo = new THREE.RingGeometry(0.18, 0.24, 24);
    rippleGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 12; i += 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(rippleGeo, mat);
      mesh.position.y = -0.14;
      mesh.visible = false;
      this.effectsGroup.add(mesh);
      this.rainRipples.push({ mesh, mat, age: 99, maxAge: 1.2 });
    }

    // Build 22 warm floating festival sky lanterns
    const lanternBodyGeo = new THREE.CylinderGeometry(0.16, 0.11, 0.34, 8, 1, true);
    const lanternCapGeo = new THREE.CircleGeometry(0.16, 8);
    lanternCapGeo.rotateX(-Math.PI / 2);
    const lanternGlowGeo = new THREE.SphereGeometry(0.06, 8, 8);

    const paperMat = new THREE.MeshStandardMaterial({
      color: 0xfdba74,
      emissive: 0xf97316,
      emissiveIntensity: 1.35,
      roughness: 0.55,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    for (let i = 0; i < 22; i += 1) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(lanternBodyGeo, paperMat);
      const cap = new THREE.Mesh(lanternCapGeo, paperMat);
      cap.position.y = 0.17;
      const flame = new THREE.Mesh(lanternGlowGeo, flameMat);
      flame.position.y = -0.08;
      group.add(body, cap, flame);

      const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.25;
      const radius = 10 + (i % 5) * 4.2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = 2.0 + (i * 1.15) % 16;

      group.position.set(x, y, z);
      this.skyLanternsGroup.add(group);
      this.skyLanterns.push({
        group,
        x,
        y,
        z,
        riseSpeed: 0.32 + (i % 4) * 0.09,
        phase: i * 0.8,
      });
    }
    this.skyLanternsGroup.visible = false;
    this.effectsGroup.add(this.skyLanternsGroup);

    this.setWeatherMode(this.weatherMode);
  }

  public registerSwayNode(
    object: THREE.Object3D,
    amplitude = 0.08,
    speed = 1.6,
    isLantern = false,
  ): void {
    const phaseOffset = object.position.x * 0.45 + object.position.z * 0.38;
    this.swayNodes.push({
      object,
      amplitude,
      speed,
      phaseOffset,
      baseRotX: object.rotation.x,
      baseRotZ: object.rotation.z,
      isLantern,
    });
  }

  public registerMultiSegmentStalk(
    segments: THREE.Object3D[],
    amplitude = 0.06,
    speed = 1.5,
  ): void {
    const root = segments[0];
    const phaseOffset = root ? root.position.x * 0.55 + root.position.z * 0.42 : 0;
    this.multiSegmentStalks.push({
      segments,
      amplitude,
      speed,
      phaseOffset,
    });
  }

  public setWindStrength(strength: number): void {
    this.windStrength = THREE.MathUtils.clamp(strength, 0, 1);
  }

  public setWeatherMode(mode: WeatherMode): void {
    this.weatherMode = mode;
    this.particleInst.visible = mode !== 'clear';

    const cA = new THREE.Color();
    const cB = new THREE.Color();
    if (mode === 'light_rain') {
      this.particleMat.color.setHex(0xcbe8ff);
      this.particleMat.opacity = 0.58;
      cA.set('#bae6fd');
      cB.set('#e0f2fe');
    } else if (mode === 'petals') {
      this.particleMat.color.setHex(0xffffff);
      this.particleMat.opacity = 0.92;
      cA.set('#fde047'); // Mai vàng
      cB.set('#fda4af'); // Hoa đào
    } else {
      // fireflies
      this.particleMat.color.setHex(0xfef08a);
      this.particleMat.opacity = 0.9;
      cA.set('#fde047');
      cB.set('#6ee7b7');
    }

    for (let i = 0; i < this.particleCount; i += 1) {
      this.particleInst.setColorAt(i, i % 2 === 0 ? cA : cB);
    }
    if (this.particleInst.instanceColor) {
      this.particleInst.instanceColor.needsUpdate = true;
    }

    if (mode !== 'light_rain') {
      this.rainRipples.forEach((r) => {
        r.mesh.visible = false;
        r.age = 99;
      });
    }
  }

  public setShowSkyLanterns(visible: boolean): void {
    this.showSkyLanterns = visible;
    this.skyLanternsGroup.visible = visible;
  }

  public update(delta: number, elapsed: number, reducedMotion: boolean): void {
    const windFactor = reducedMotion ? 0.15 : 0.18 + this.windStrength * 1.45;
    const gust = Math.sin(elapsed * 0.72) * 0.35 + 0.65;

    // 1. Single-pivot foliage canopies, flowers, lotus leaves, and hanging lanterns
    for (let i = 0; i < this.swayNodes.length; i += 1) {
      const node = this.swayNodes[i];
      if (!node.object.visible) continue;
      const t = elapsed * node.speed + node.phaseOffset;
      const primary = Math.sin(t) * gust;
      const flutter = Math.sin(t * 2.65 + 1.1) * 0.28;
      const sway = (primary + flutter) * node.amplitude * windFactor;

      if (node.isLantern) {
        node.object.rotation.z = node.baseRotZ + sway * 1.45;
        node.object.rotation.x = node.baseRotX + Math.cos(t * 0.85) * node.amplitude * windFactor * 0.8;
      } else {
        node.object.rotation.z = node.baseRotZ + sway;
        node.object.rotation.x = node.baseRotX + Math.cos(t * 1.15) * node.amplitude * windFactor * 0.65;
      }
    }

    // 2. Multi-segment bamboo & tree stalks (upper segments bend progressively more)
    for (let i = 0; i < this.multiSegmentStalks.length; i += 1) {
      const stalk = this.multiSegmentStalks[i];
      const baseTime = elapsed * stalk.speed + stalk.phaseOffset;
      for (let s = 0; s < stalk.segments.length; s += 1) {
        const seg = stalk.segments[s];
        const heightWeight = (s + 1) / stalk.segments.length;
        const lag = s * 0.35;
        const primary = Math.sin(baseTime - lag) * gust;
        const flutter = Math.sin((baseTime - lag) * 2.4) * 0.22;
        const bend = (primary + flutter) * stalk.amplitude * heightWeight * windFactor;
        seg.rotation.z = bend;
        seg.rotation.x = Math.cos(baseTime * 0.9 - lag) * stalk.amplitude * heightWeight * windFactor * 0.5;
      }
    }

    // 3. Weather particles
    if (this.weatherMode !== 'clear' && !reducedMotion) {
      const windPushX = 0.4 + this.windStrength * 3.1;
      const windPushZ = 0.2 + this.windStrength * 1.3;

      for (let i = 0; i < this.particleCount; i += 1) {
        const p = this.particleData[i];
        if (this.weatherMode === 'light_rain') {
          p.y -= delta * (8.5 + this.windStrength * 3.0);
          p.x += delta * windPushX * 0.55;
          p.z += delta * windPushZ * 0.35;
          if (p.y < -0.2) {
            p.y = 9.5 + Math.random() * 4;
            const a = Math.random() * Math.PI * 2;
            const r = 2.5 + Math.random() * 14;
            p.x = Math.cos(a) * r;
            p.z = Math.sin(a) * r;
          }
          _dummy.position.set(p.x, p.y, p.z);
          _dummy.rotation.set(0, 0, -0.14 * windFactor);
          _dummy.scale.set(0.22, 2.8, 0.22);
        } else if (this.weatherMode === 'petals') {
          p.y -= delta * (0.55 + (i % 3) * 0.14);
          p.x += delta * (windPushX * 0.65 + Math.sin(elapsed * 1.6 + p.phase) * 0.45);
          p.z += delta * (windPushZ * 0.5 + Math.cos(elapsed * 1.3 + p.phase) * 0.35);
          if (p.y < 0.05 || Math.abs(p.x) > 16 || Math.abs(p.z) > 16) {
            p.y = 7.5 + Math.random() * 4.5;
            p.x = -12 + Math.random() * 20;
            p.z = -12 + Math.random() * 20;
          }
          _dummy.position.set(p.x, p.y, p.z);
          _dummy.rotation.set(
            elapsed * 1.8 + p.phase,
            elapsed * 1.3 + p.phase,
            elapsed * 0.9,
          );
          _dummy.scale.set(p.scale * 1.35, p.scale * 0.32, p.scale * 0.95);
        } else {
          // Warm fireflies drifting gently around gardens & water
          const hoverX = p.x + Math.sin(elapsed * 0.65 + p.phase) * (0.65 + this.windStrength * 0.9);
          const hoverY = 0.6 + ((p.y * 0.5) % 4.5) + Math.sin(elapsed * 1.15 + p.phase) * 0.35;
          const hoverZ = p.z + Math.cos(elapsed * 0.58 + p.phase) * (0.65 + this.windStrength * 0.7);
          const pulse = 0.45 + 0.55 * (Math.sin(elapsed * 2.8 + p.phase * 3) * 0.5 + 0.5);
          _dummy.position.set(hoverX, hoverY, hoverZ);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.setScalar(p.scale * 0.72 * pulse);
        }

        _dummy.updateMatrix();
        this.particleInst.setMatrixAt(i, _dummy.matrix);
      }
      this.particleInst.instanceMatrix.needsUpdate = true;

      // Rain splash ripple rings on the reflective bay water
      if (this.weatherMode === 'light_rain') {
        this.rippleSpawnCooldown -= delta;
        if (this.rippleSpawnCooldown <= 0) {
          this.rippleSpawnCooldown = 0.14;
          const free = this.rainRipples.find((r) => r.age >= r.maxAge);
          if (free) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 12.2 + Math.random() * 14;
            free.mesh.position.set(Math.cos(angle) * dist, -0.14, Math.sin(angle) * dist);
            free.age = 0;
            free.mesh.visible = true;
          }
        }

        for (let i = 0; i < this.rainRipples.length; i += 1) {
          const r = this.rainRipples[i];
          if (r.age >= r.maxAge) continue;
          r.age += delta;
          const t = r.age / r.maxAge;
          if (t >= 1) {
            r.mesh.visible = false;
          } else {
            const s = 0.5 + t * 3.6;
            r.mesh.scale.set(s, 1, s);
            r.mat.opacity = (1 - t) * 0.48;
          }
        }
      }
    }

    // 4. Floating Sky Lanterns for 'Đêm Lễ Hội Đèn Trời'
    if (this.showSkyLanterns && !reducedMotion) {
      for (let i = 0; i < this.skyLanterns.length; i += 1) {
        const l = this.skyLanterns[i];
        l.y += delta * l.riseSpeed;
        if (l.y > 20) l.y = 1.6;
        const driftX = Math.sin(elapsed * 0.45 + l.phase) * (0.7 + this.windStrength * 1.4);
        const driftZ = Math.cos(elapsed * 0.38 + l.phase) * (0.5 + this.windStrength * 1.1);
        l.group.position.set(l.x + driftX, l.y, l.z + driftZ);
        l.group.rotation.z = Math.sin(elapsed * 0.9 + l.phase) * 0.08 * windFactor;
      }
    }
  }

  public dispose(): void {
    this.swayNodes.length = 0;
    this.multiSegmentStalks.length = 0;
    this.effectsGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
  }
}
