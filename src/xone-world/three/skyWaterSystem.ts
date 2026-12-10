import * as THREE from 'three';
import type { SkyPresetId, SpaceThemeId } from '../core/types';
import { SKY_PRESET_MAP } from '../core/worldPresets';
import { loadOptionalSkyTexture } from './loadSafeGlb';

function createProceduralEquirectSky(presetId: SkyPresetId): THREE.CanvasTexture {
  const preset = SKY_PRESET_MAP[presetId] ?? SKY_PRESET_MAP.dong_son_sunset;
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Smooth vertical sky-to-horizon-to-nadir gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0.0, preset.zenithHex);
  grad.addColorStop(0.32, preset.midSkyHex);
  grad.addColorStop(0.495, preset.horizonHex);
  grad.addColorStop(0.54, preset.nadirHex);
  grad.addColorStop(1.0, preset.nadirHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft horizon atmospheric scattering band
  const haze = ctx.createLinearGradient(0, height * 0.4, 0, height * 0.56);
  haze.addColorStop(0, 'rgba(255,255,255,0)');
  haze.addColorStop(0.55, `${preset.horizonHex}66`);
  haze.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, height * 0.4, width, height * 0.16);

  // Sun or moon halo positioned from sunDirection
  const [sx, sy, sz] = preset.sunDirection;
  const az = Math.atan2(sz, sx);
  const elev = Math.atan2(sy, Math.hypot(sx, sz));
  const sunU = (((az / (Math.PI * 2)) + 0.5) % 1 + 1) % 1;
  const sunV = 0.5 - elev / Math.PI;
  const sunX = sunU * width;
  const sunY = sunV * height;

  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 170);
  halo.addColorStop(0, '#ffffff');
  halo.addColorStop(0.14, `${preset.sunHex}ee`);
  halo.addColorStop(0.45, `${preset.horizonHex}55`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  // Painterly atmospheric cirrus clouds
  ctx.save();
  for (let i = 0; i < 18; i += 1) {
    const cx = ((i * 197) % width);
    const cy = height * (0.24 + ((i * 29) % 21) / 100);
    const cw = 90 + (i % 5) * 48;
    const ch = 12 + (i % 3) * 8;
    const cloudGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, cw);
    cloudGrad.addColorStop(0, `${preset.sunHex}30`);
    cloudGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cloudGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw, ch, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Emerald-gold aurora ribbons for XONE Aurora Night
  if (preset.showAurora) {
    ctx.save();
    for (let ribbon = 0; ribbon < 3; ribbon += 1) {
      const yBase = height * (0.18 + ribbon * 0.065);
      const aGrad = ctx.createLinearGradient(0, yBase - 42, 0, yBase + 42);
      aGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
      aGrad.addColorStop(0.45, ribbon === 1 ? 'rgba(250, 204, 21, 0.24)' : 'rgba(16, 185, 129, 0.34)');
      aGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = aGrad;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= width; x += 32) {
        const wave = Math.sin((x / width) * Math.PI * 4 + ribbon * 1.4) * 24;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.lineTo(width, yBase + 60);
      ctx.lineTo(0, yBase + 60);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Crisp upper-hemisphere starlight on night & sunset skies
  if (preset.showStars) {
    for (let i = 0; i < 240; i += 1) {
      const x = ((i * 7919) % width);
      const y = ((i * 4211) % Math.floor(height * 0.42));
      const r = i % 9 === 0 ? 1.7 : 0.95;
      ctx.fillStyle =
        i % 7 === 0
          ? 'rgba(253, 224, 71, 0.85)'
          : i % 5 === 0
            ? 'rgba(110, 231, 183, 0.75)'
            : 'rgba(241, 245, 249, 0.72)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a tileable procedural normal map for realistic shimmering ocean ripples.
 */
function createWaterNormalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const heightAt = (u: number, v: number) => {
    const a = Math.sin(u * Math.PI * 2 * 3 + Math.cos(v * Math.PI * 2 * 2) * 0.6);
    const b = Math.cos(v * Math.PI * 2 * 4 - Math.sin(u * Math.PI * 2 * 3) * 0.5);
    const c = Math.sin((u + v) * Math.PI * 2 * 6) * 0.45;
    const d = Math.cos((u - v * 2) * Math.PI * 2 * 5) * 0.35;
    return (a + b + c + d) * 0.22;
  };

  const eps = 1 / size;
  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const dx = (heightAt(u + eps, v) - heightAt(u - eps, v)) * 2.2;
      const dy = (heightAt(u, v + eps) - heightAt(u, v - eps)) * 2.2;
      const nz = 1.0;
      const len = Math.hypot(dx, dy, nz);
      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createKarstMountainsGroup(): THREE.Group {
  const group = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x162230,
    roughness: 0.92,
    metalness: 0.06,
    flatShading: true,
  });
  const mistCapMat = new THREE.MeshStandardMaterial({
    color: 0x203542,
    roughness: 0.88,
    metalness: 0.05,
    flatShading: true,
  });

  // Ring of distant atmospheric Ha Long / Ninh Binh style limestone karst peaks
  const peakDefs: Array<[number, number, number, number]> = [
    [-36, -42, 13, 18],
    [-16, -48, 10, 14],
    [12, -52, 14, 21],
    [38, -40, 12, 17],
    [49, -12, 11, 15],
    [46, 24, 13, 19],
    [28, 45, 10, 13],
    [-26, 46, 12, 16],
    [-46, 22, 11, 15],
    [-48, -14, 14, 20],
  ];

  peakDefs.forEach(([px, pz, rad, height], idx) => {
    const cluster = new THREE.Group();
    cluster.position.set(px, -0.4, pz);

    const mainPeak = new THREE.Mesh(
      new THREE.CylinderGeometry(rad * 0.24, rad * 0.95, height, 7),
      idx % 2 === 0 ? rockMat : mistCapMat,
    );
    mainPeak.position.y = height * 0.45;
    mainPeak.rotation.y = idx * 0.8;
    cluster.add(mainPeak);

    // Secondary shoulder karst peak
    const sidePeak = new THREE.Mesh(
      new THREE.CylinderGeometry(rad * 0.18, rad * 0.65, height * 0.62, 6),
      rockMat,
    );
    sidePeak.position.set(rad * 0.55, height * 0.28, rad * 0.3);
    cluster.add(sidePeak);

    group.add(cluster);
  });

  return group;
}

function createStageBeamsGroup(): {
  group: THREE.Group;
  pivots: THREE.Group[];
  materials: THREE.MeshBasicMaterial[];
} {
  const group = new THREE.Group();
  const pivots: THREE.Group[] = [];
  const materials: THREE.MeshBasicMaterial[] = [];

  const beamGeo = new THREE.ConeGeometry(2.3, 18, 20, 1, true);
  beamGeo.translate(0, -9, 0);

  const positions: Array<[number, number, number, number]> = [
    [-9.5, 13.5, -9.5, 0x10b981],
    [9.5, 13.5, -9.5, 0x2dd4bf],
    [-9.5, 13.5, 9.5, 0xfacc15],
    [9.5, 13.5, 9.5, 0xf59e0b],
  ];

  positions.forEach(([x, y, z, colorHex]) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);

    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.085,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const cone = new THREE.Mesh(beamGeo, mat);
    pivot.add(cone);
    pivot.lookAt(0, 0.5, 0);
    group.add(pivot);
    pivots.push(pivot);
    materials.push(mat);
  });

  return { group, pivots, materials };
}

/**
 * Manages the 360° Sky Dome, dynamic PMREM IBL Environment Reflections,
 * Infinite Animated Reflective Water Plane, Distant Karst Mountains,
 * and Lightweight Volumetric Stage Beams.
 */
export class SkyWaterSystem {
  public readonly group = new THREE.Group();
  public readonly waterMesh: THREE.Mesh;
  public readonly karstGroup = new THREE.Group();
  public readonly karstProceduralGroup: THREE.Group;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private pmrem: THREE.PMREMGenerator;
  private assetBaseUrl?: string;

  private waterMat: THREE.MeshPhysicalMaterial;
  private waterNormalA: THREE.CanvasTexture;
  private stageBeams: {
    group: THREE.Group;
    pivots: THREE.Group[];
    materials: THREE.MeshBasicMaterial[];
  };

  private currentSkyTexture: THREE.Texture | null = null;
  private currentEnvRT: THREE.WebGLRenderTarget | null = null;
  private skyLoadNonce = 0;

  private activeSpaceTheme: SpaceThemeId = 'heritage_bay';
  private stageBeamsEnabled = true;
  private waterAnimEnabled = true;
  private disposed = false;

  constructor(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    maxAnisotropy: number,
    isSoftwareGl: boolean,
    assetBaseUrl?: string,
  ) {
    this.renderer = renderer;
    this.scene = scene;
    this.assetBaseUrl = assetBaseUrl;
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.pmrem.compileEquirectangularShader();

    // Infinite animated reflective water surface (radius = 110m)
    this.waterNormalA = createWaterNormalTexture(maxAnisotropy);
    this.waterMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0c2738'),
      roughness: 0.14,
      metalness: 0.42,
      clearcoat: isSoftwareGl ? 0 : 0.85,
      clearcoatRoughness: 0.12,
      normalMap: this.waterNormalA,
      normalScale: new THREE.Vector2(0.42, 0.42),
      envMapIntensity: 1.35,
    });

    const waterGeo = new THREE.CircleGeometry(112, 72);
    waterGeo.rotateX(-Math.PI / 2);
    this.waterMesh = new THREE.Mesh(waterGeo, this.waterMat);
    this.waterMesh.position.y = -0.22;
    this.waterMesh.receiveShadow = true;
    this.waterMesh.userData.isWater = true;
    this.waterMesh.layers.enable(2);
    this.group.add(this.waterMesh);

    // Distant Karst Limestone Mountains (Vịnh Di Sản horizon)
    this.karstProceduralGroup = createKarstMountainsGroup();
    this.karstGroup.add(this.karstProceduralGroup);
    this.group.add(this.karstGroup);

    // Lightweight volumetric stage light cones / warm sunbeams
    this.stageBeams = createStageBeamsGroup();
    this.group.add(this.stageBeams.group);

    this.applySkyPreset('dong_son_sunset');
    this.applySpaceTheme('heritage_bay');
  }

  private setEnvironmentFromEquirect(tex: THREE.Texture): void {
    if (this.disposed) {
      tex.dispose();
      return;
    }
    const nextEnv = this.pmrem.fromEquirectangular(tex);
    this.scene.background = tex;
    this.scene.environment = nextEnv.texture;

    this.currentSkyTexture?.dispose();
    this.currentEnvRT?.dispose();
    this.currentSkyTexture = tex;
    this.currentEnvRT = nextEnv;
  }

  public applySkyPreset(presetId: SkyPresetId): void {
    const preset = SKY_PRESET_MAP[presetId] ?? SKY_PRESET_MAP.dong_son_sunset;
    const nonce = ++this.skyLoadNonce;

    // Immediate procedural 360° equirectangular sky & IBL reflection
    const procTex = createProceduralEquirectSky(presetId);
    this.setEnvironmentFromEquirect(procTex);

    // Update water hue to match sky unless overridden by Night Mirror / Concert Arena
    this.refreshWaterLook(presetId);

    // Optionally upgrade to real 4K CC0 equirectangular file if present at assetBaseUrl
    if (this.assetBaseUrl && preset.optionalSkyFile) {
      void loadOptionalSkyTexture(this.assetBaseUrl, preset.optionalSkyFile).then((loadedTex) => {
        if (!loadedTex || this.disposed || nonce !== this.skyLoadNonce) {
          loadedTex?.dispose();
          return;
        }
        this.setEnvironmentFromEquirect(loadedTex);
      });
    }
  }

  public applySpaceTheme(theme: SpaceThemeId, currentSkyId?: SkyPresetId): void {
    this.activeSpaceTheme = theme;
    this.karstGroup.visible = theme === 'heritage_bay' || theme === 'tropical_garden';
    this.refreshWaterLook(currentSkyId ?? 'dong_son_sunset');
    this.updateBeamVisibility();
  }

  private refreshWaterLook(skyId: SkyPresetId): void {
    const sky = SKY_PRESET_MAP[skyId] ?? SKY_PRESET_MAP.dong_son_sunset;

    if (this.activeSpaceTheme === 'night_mirror') {
      this.waterMat.color.set('#050912');
      this.waterMat.roughness = 0.05;
      this.waterMat.metalness = 0.82;
      this.waterMat.normalScale.set(0.12, 0.12);
      this.waterMat.envMapIntensity = 1.85;
    } else if (this.activeSpaceTheme === 'concert_arena') {
      this.waterMat.color.set('#09101c');
      this.waterMat.roughness = 0.11;
      this.waterMat.metalness = 0.72;
      this.waterMat.normalScale.set(0.08, 0.08);
      this.waterMat.envMapIntensity = 1.65;
    } else if (this.activeSpaceTheme === 'tropical_garden') {
      this.waterMat.color.set(sky.waterShallowHex);
      this.waterMat.roughness = 0.16;
      this.waterMat.metalness = 0.34;
      this.waterMat.normalScale.set(0.45, 0.45);
      this.waterMat.envMapIntensity = 1.3;
    } else {
      // heritage_bay
      this.waterMat.color.set(sky.waterDeepHex);
      this.waterMat.roughness = 0.14;
      this.waterMat.metalness = 0.46;
      this.waterMat.normalScale.set(0.42, 0.42);
      this.waterMat.envMapIntensity = 1.45;
    }
  }

  public setStageBeamsEnabled(enabled: boolean): void {
    this.stageBeamsEnabled = enabled;
    this.updateBeamVisibility();
  }

  private updateBeamVisibility(): void {
    this.stageBeams.group.visible = this.stageBeamsEnabled;
  }

  public setWaterAnimationEnabled(enabled: boolean): void {
    this.waterAnimEnabled = enabled;
  }

  public update(
    delta: number,
    elapsed: number,
    windStrength: number,
    audioEnergy: number,
    reducedMotion: boolean,
  ): void {
    // Animate water ripple normal map smoothly with wind
    if (this.waterAnimEnabled && !reducedMotion) {
      const speed = 0.035 + windStrength * 0.085;
      this.waterNormalA.offset.x = (this.waterNormalA.offset.x + delta * speed) % 1;
      this.waterNormalA.offset.y = (this.waterNormalA.offset.y + delta * speed * 0.62) % 1;
      const rippleScale =
        this.activeSpaceTheme === 'night_mirror' || this.activeSpaceTheme === 'concert_arena'
          ? 0.08 + windStrength * 0.08
          : 0.25 + windStrength * 0.42;
      this.waterMat.normalScale.set(rippleScale, rippleScale);
    }

    // Volumetric stage beams sweep smoothly (more dynamic in Concert Arena mode)
    if (this.stageBeamsEnabled) {
      const isConcert = this.activeSpaceTheme === 'concert_arena';
      const baseOpacity = isConcert ? 0.11 + audioEnergy * 0.13 : 0.055 + audioEnergy * 0.05;
      for (let i = 0; i < this.stageBeams.pivots.length; i += 1) {
        const pivot = this.stageBeams.pivots[i];
        const mat = this.stageBeams.materials[i];
        mat.opacity = baseOpacity;
        if (!reducedMotion) {
          const sweepSpeed = isConcert ? 0.85 : 0.22;
          const sweepAmp = isConcert ? 4.2 : 1.4;
          const tx = Math.sin(elapsed * sweepSpeed + i * 1.6) * sweepAmp;
          const tz = Math.cos(elapsed * sweepSpeed * 0.8 + i * 1.2) * sweepAmp;
          pivot.lookAt(tx, 0.4, tz);
        }
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.currentSkyTexture?.dispose();
    this.currentEnvRT?.dispose();
    this.pmrem.dispose();
    this.waterNormalA.dispose();

    this.group.traverse((obj) => {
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
