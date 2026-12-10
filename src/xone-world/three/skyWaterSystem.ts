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
 * Builds a dedicated HDR-range procedural IBL Studio Scene for PMREMGenerator.
 * Unlike LDR 2D CanvasTexture (capped at RGB 1.0), meshes with toneMapped=false
 * and multiplied color luminance (> 1.0) bake genuine HDR specular lobes into
 * the HalfFloat PMREM cubemap — producing crisp sun/moon glints, horizon bands,
 * and upward emerald-gold bay bounce reflections across metallic bronze & water.
 */
function buildProceduralIblRenderTarget(
  pmrem: THREE.PMREMGenerator,
  presetId: SkyPresetId,
  spaceTheme: SpaceThemeId,
  skyTex: THREE.Texture,
): THREE.WebGLRenderTarget {
  const preset = SKY_PRESET_MAP[presetId] ?? SKY_PRESET_MAP.dong_son_sunset;
  const isHeritageBay = spaceTheme === 'heritage_bay';
  const iblScene = new THREE.Scene();
  const disposables: Array<{ dispose: () => void }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // 1. Base equirectangular sky dome carrying the full sky gradient
  const domeGeo = trackGeo(new THREE.SphereGeometry(42, 32, 20));
  const domeBaseColor = new THREE.Color('#ffffff').multiplyScalar(isHeritageBay ? 1.24 : 1.08);
  const domeMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: skyTex,
      color: domeBaseColor,
      side: THREE.BackSide,
      toneMapped: false,
    }),
  );
  iblScene.add(new THREE.Mesh(domeGeo, domeMat));

  // 2. Primary HDR Sun / Moon specular disc & corona aligned to preset.sunDirection
  const sunDir = new THREE.Vector3(
    preset.sunDirection[0],
    preset.sunDirection[1],
    preset.sunDirection[2],
  ).normalize();

  const sunCoreColor = new THREE.Color(preset.sunHex).multiplyScalar(isHeritageBay ? 7.6 : 5.2);
  const sunCore = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(3.4, 24)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: sunCoreColor,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    ),
  );
  sunCore.position.copy(sunDir).multiplyScalar(31);
  sunCore.lookAt(0, 0, 0);
  iblScene.add(sunCore);

  const sunCoronaColor = new THREE.Color(preset.horizonHex).multiplyScalar(
    isHeritageBay ? 2.9 : 2.1,
  );
  const sunCorona = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(3.1, 8.6, 28)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: sunCoronaColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
        toneMapped: false,
      }),
    ),
  );
  sunCorona.position.copy(sunDir).multiplyScalar(32);
  sunCorona.lookAt(0, 0, 0);
  iblScene.add(sunCorona);

  // 3. Horizon atmospheric scattering band (elongated softbox around equator)
  const horizonBandColor = new THREE.Color(preset.horizonHex).multiplyScalar(
    isHeritageBay ? 2.15 : 1.55,
  );
  const horizonBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(36, 36, 5.2, 36, 1, true)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: horizonBandColor,
        side: THREE.BackSide,
        transparent: true,
        opacity: isHeritageBay ? 0.56 : 0.38,
        toneMapped: false,
      }),
    ),
  );
  horizonBand.position.y = 1.6;
  iblScene.add(horizonBand);

  // 4. Cool opposite-sky zenith fill panel for balanced warm/cool metallic rim contrast
  const oppositeDir = new THREE.Vector3(-sunDir.x, Math.max(0.45, sunDir.y * 0.8), -sunDir.z).normalize();
  const fillPanel = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(24, 10)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(preset.rimHex).multiplyScalar(isHeritageBay ? 2.2 : 1.65),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.52,
        toneMapped: false,
      }),
    ),
  );
  fillPanel.position.copy(oppositeDir).multiplyScalar(30);
  fillPanel.lookAt(0, 0, 0);
  iblScene.add(fillPanel);

  // 5. Heritage Bay upward water-caustic & golden Dong Son cove bounce strip (lower hemisphere IBL)
  const bayBounceColor = new THREE.Color(preset.waterShallowHex).multiplyScalar(
    isHeritageBay ? 1.85 : 1.05,
  );
  const bayBounceRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(8, 28, 32)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: bayBounceColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isHeritageBay ? 0.65 : 0.35,
        toneMapped: false,
      }),
    ),
  );
  bayBounceRing.rotation.x = -Math.PI / 2;
  bayBounceRing.position.y = -11;
  iblScene.add(bayBounceRing);

  if (isHeritageBay) {
    const coveWarmBounce = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(9.5, 24)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(preset.waterFresnelHex).multiplyScalar(2.15),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.6,
          toneMapped: false,
        }),
      ),
    );
    coveWarmBounce.position.set(12, -8, 12);
    coveWarmBounce.lookAt(0, 0, 0);
    iblScene.add(coveWarmBounce);
  }

  // 6. Nighttime HDR aurora ribbons or floating sky-lantern zenith lobes
  if (preset.showAurora) {
    const auroraStrip = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(36, 6.5)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color('#34d399').multiplyScalar(3.4),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72,
          toneMapped: false,
        }),
      ),
    );
    auroraStrip.position.set(0, 22, -16);
    auroraStrip.lookAt(0, 0, 0);
    iblScene.add(auroraStrip);
  }

  if (preset.showSkyLanterns) {
    const lanternCanopy = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(14, 24)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color('#fbbf24').multiplyScalar(2.85),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.62,
          toneMapped: false,
        }),
      ),
    );
    lanternCanopy.position.set(4, 24, 6);
    lanternCanopy.lookAt(0, 0, 0);
    iblScene.add(lanternCanopy);
  }

  const envRT = pmrem.fromScene(iblScene, 0.03);
  for (let i = 0; i < disposables.length; i += 1) {
    disposables[i].dispose();
  }
  return envRT;
}

/**
 * Manages the 360° Sky Dome, dynamic HDR PMREM IBL Environment Reflections,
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
  private waterNormalB: THREE.CanvasTexture;
  private waterBounceLight: THREE.PointLight;
  private bayCausticLight: THREE.PointLight;
  private waterUniforms = {
    uWaterTime: { value: 0 },
    uWindDir: { value: new THREE.Vector2(Math.sin(Math.PI / 4), -Math.cos(Math.PI / 4)) },
    uWaveSpeed: { value: 1.0 },
    uWaveAmplitude: { value: 1.0 },
    uSunDir: { value: new THREE.Vector3(-24, 11, -18).normalize() },
    uSunColor: { value: new THREE.Color('#ffbe6b') },
    uSkyZenithColor: { value: new THREE.Color('#0d1026') },
    uSkyHorizonColor: { value: new THREE.Color('#e07a3b') },
    uShallowColor: { value: new THREE.Color('#155e63') },
    uFresnelColor: { value: new THREE.Color('#f6a861') },
    uHeritageBoost: { value: 1.0 },
  };
  private stageBeams: {
    group: THREE.Group;
    pivots: THREE.Group[];
    materials: THREE.MeshBasicMaterial[];
  };

  private currentSkyTexture: THREE.Texture | null = null;
  private currentEnvRT: THREE.WebGLRenderTarget | null = null;
  private hasExternalSkyTexture = false;
  private skyLoadNonce = 0;

  private activeSpaceTheme: SpaceThemeId = 'heritage_bay';
  private activeSkyPreset: SkyPresetId = 'dong_son_sunset';
  private stageBeamsEnabled = true;
  private waterAnimEnabled = true;
  private waveSpeed = 1.0;
  private waveAmplitude = 1.0;
  private windDirX = Math.sin(THREE.MathUtils.degToRad(45));
  private windDirZ = -Math.cos(THREE.MathUtils.degToRad(45));
  private waterPhase = 0;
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

    // Infinite animated reflective water surface (radius = 112m) with dual cross-ripples & Heritage Bay optical shader
    this.waterNormalA = createWaterNormalTexture(maxAnisotropy);
    this.waterNormalB = createWaterNormalTexture(maxAnisotropy);
    this.waterNormalB.repeat.set(34, 34);
    this.waterNormalB.offset.set(0.37, 0.61);

    this.waterMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0c2738'),
      roughness: 0.052,
      metalness: 0.66,
      ior: 1.333,
      reflectivity: 1.0,
      specularIntensity: 1.0,
      specularColor: new THREE.Color('#fff5db'),
      clearcoat: isSoftwareGl ? 0 : 1.0,
      clearcoatRoughness: 0.03,
      clearcoatNormalMap: isSoftwareGl ? null : this.waterNormalB,
      clearcoatNormalScale: new THREE.Vector2(0.28, 0.28),
      normalMap: this.waterNormalA,
      normalScale: new THREE.Vector2(0.4, 0.4),
      envMapIntensity: 2.55,
    });

    const waterUniforms = this.waterUniforms;
    this.waterMat.onBeforeCompile = (shader) => {
      shader.uniforms.uWaterTime = waterUniforms.uWaterTime;
      shader.uniforms.uWindDir = waterUniforms.uWindDir;
      shader.uniforms.uWaveSpeed = waterUniforms.uWaveSpeed;
      shader.uniforms.uWaveAmplitude = waterUniforms.uWaveAmplitude;
      shader.uniforms.uSunDir = waterUniforms.uSunDir;
      shader.uniforms.uSunColor = waterUniforms.uSunColor;
      shader.uniforms.uSkyZenithColor = waterUniforms.uSkyZenithColor;
      shader.uniforms.uSkyHorizonColor = waterUniforms.uSkyHorizonColor;
      shader.uniforms.uShallowColor = waterUniforms.uShallowColor;
      shader.uniforms.uFresnelColor = waterUniforms.uFresnelColor;
      shader.uniforms.uHeritageBoost = waterUniforms.uHeritageBoost;

      shader.vertexShader =
        `uniform float uWaterTime;
        uniform vec2 uWindDir;
        uniform float uWaveAmplitude;
        uniform float uHeritageBoost;
        varying vec3 vWaterWorldPos;
        varying float vWaveCrest;\n` +
        shader.vertexShader
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            float localWaveCrest = 0.0;
            {
              vec2 wPosXZ = (modelMatrix * vec4(transformed, 1.0)).xz;
              float radialR = length(wPosXZ);
              float bayMask = smoothstep(8.2, 12.6, radialR) * smoothstep(108.0, 50.0, radialR);
              vec2 wDir = normalize(uWindDir + vec2(0.0001, 0.0));
              vec2 wCross = vec2(-wDir.y * 0.68 + wDir.x * 0.73, wDir.x * 0.68 + wDir.y * 0.73);
              float swellA = sin(dot(wPosXZ, wDir) * 0.44 - uWaterTime * 1.9);
              float swellB = cos(dot(wPosXZ, wCross) * 0.62 - uWaterTime * 2.35);
              float radialTide = sin(radialR * 0.38 - uWaterTime * 1.35) * 0.35;
              float combined = swellA * 0.56 + swellB * 0.30 + radialTide * 0.14;
              float swellHeight = combined * 0.19 * uWaveAmplitude * bayMask * (0.55 + 0.45 * uHeritageBoost);
              transformed.y += swellHeight;
              localWaveCrest = clamp(combined * 0.5 + 0.5, 0.0, 1.0) * bayMask;
            }`,
          )
          .replace(
            '#include <worldpos_vertex>',
            `#include <worldpos_vertex>
            vWaterWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
            vWaveCrest = localWaveCrest;`,
          );

      shader.fragmentShader =
        `uniform float uWaterTime;
        uniform vec2 uWindDir;
        uniform float uWaveSpeed;
        uniform float uWaveAmplitude;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uSkyZenithColor;
        uniform vec3 uSkyHorizonColor;
        uniform vec3 uShallowColor;
        uniform vec3 uFresnelColor;
        uniform float uHeritageBoost;
        varying vec3 vWaterWorldPos;
        varying float vWaveCrest;\n` +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          {
            vec3 wViewDir = normalize(cameraPosition - vWaterWorldPos);
            vec2 wp = vWaterWorldPos.xz;
            float wTime = uWaterTime;
            float ampFactor = 0.24 + 0.76 * uWaveAmplitude;
            float calmClarity = clamp(1.18 - uWaveAmplitude * 0.32, 0.45, 1.15);

            // 3-octave directional wave normals synchronized with wind vector, speed & amplitude
            vec2 dA = normalize(uWindDir + vec2(0.0001, 0.0));
            vec2 dB = vec2(-dA.y * 0.65 + dA.x * 0.76, dA.x * 0.65 + dA.y * 0.76);
            float w1 = sin(dot(wp, dA) * 0.74 - wTime * 2.15 + cos(dot(wp, dB) * 0.44 + wTime * 1.15));
            float w2 = cos(dot(wp, dB) * 1.12 - wTime * 2.75 + sin(dot(wp, dA) * 0.68 - wTime * 0.95));
            float w3 = sin(dot(wp, dA * 1.72 - dB * 0.92) * 1.55 - wTime * 3.55);

            vec3 waveN = normalize(vec3(
              ((w1 * 0.16 + w3 * 0.105) * dA.x + w2 * 0.13 * dB.x) * ampFactor,
              1.0,
              ((w1 * 0.16 + w3 * 0.105) * dA.y + w2 * 0.13 * dB.y) * ampFactor
            ));

            // Physically-motivated Schlick Fresnel & sky dome horizon reflection gradient
            float ndotv = clamp(dot(waveN, wViewDir), 0.0, 1.0);
            float schlick = 0.02 + 0.98 * pow(1.0 - ndotv, 4.6);
            float grazingSheen = pow(1.0 - ndotv, 2.6);
            vec3 reflDir = reflect(-wViewDir, waveN);
            float reflHorizonBand = pow(1.0 - clamp(reflDir.y, 0.0, 1.0), 2.35);
            vec3 reflectedSky = mix(uSkyZenithColor, uSkyHorizonColor, reflHorizonBand);

            // Anisotropic sun/moon glitter column stretching across Heritage Bay swells
            vec3 sunL = normalize(uSunDir);
            vec3 halfVec = normalize(sunL + wViewDir);
            float broadExp = mix(58.0, 26.0, clamp(uWaveAmplitude * 0.5, 0.0, 1.0));
            float specBroad = pow(max(dot(waveN, halfVec), 0.0), broadExp);
            float specSparkle = pow(max(dot(waveN, halfVec), 0.0), 235.0);
            float glitterMask = smoothstep(0.24, 0.92, (w1 * 0.5 + 0.5) * (w3 * 0.5 + 0.5) + 0.22 * ampFactor);
            float sunPathAlign = pow(max(dot(normalize(vec3(reflDir.x, max(reflDir.y, 0.02), reflDir.z)), sunL), 0.0), mix(18.0, 7.5, clamp(uWaveAmplitude * 0.45, 0.0, 1.0)));

            // Coastal emerald shallows, sunlit caustics & gentle rhythmic shoreline foam lap
            float radialDist = length(wp);
            float shoreBand = smoothstep(30.0, 9.4, radialDist) * smoothstep(6.2, 10.0, radialDist);
            float shoreLapWave = 0.5 + 0.5 * sin(radialDist * 2.1 - wTime * 2.4 + w2 * 1.6);
            float shoreFoam = smoothstep(11.4, 8.7, radialDist) * smoothstep(7.6, 8.9, radialDist) * shoreLapWave * (0.28 + 0.45 * ampFactor);
            float caustic = pow(
              clamp(
                0.5 + 0.5 * sin(dot(wp, dA) * 1.4 - wTime * 1.95) * cos(dot(wp, dB) * 1.5 + wTime * 1.55),
                0.0,
                1.0
              ),
              2.1
            );

            // Warm golden reflection streak from Bến Trống Đồng cove & pier lanterns
            float coveDist = length(wp - vec2(6.2, 5.8));
            float coveGlow = smoothstep(16.0, 2.0, coveDist) * (0.68 + 0.32 * sin(wTime * 2.3 + w2 * 2.2));
            float crestSubsurface = vWaveCrest * (0.12 + 0.22 * uWaveAmplitude) * uHeritageBoost;

            float hBoost = uHeritageBoost;
            vec3 bayGlow = vec3(0.0);
            bayGlow += reflectedSky * (schlick * (0.34 + 0.52 * hBoost) * calmClarity);
            bayGlow += uFresnelColor * (grazingSheen * (0.14 + 0.26 * hBoost));
            bayGlow += uSunColor * (
              specBroad * (0.28 + 0.44 * hBoost) +
              sunPathAlign * (0.22 + 0.36 * hBoost) * calmClarity +
              specSparkle * glitterMask * (1.05 + 1.45 * hBoost)
            );
            bayGlow += uShallowColor * (shoreBand * (0.14 + caustic * 0.38 * ampFactor) + crestSubsurface) * (0.35 + 0.95 * hBoost);
            bayGlow += mix(uShallowColor, vec3(0.88, 0.97, 0.96), 0.55) * shoreFoam * 0.34 * hBoost;
            bayGlow += vec3(1.0, 0.78, 0.34) * coveGlow * 0.34 * hBoost;

            totalEmissiveRadiance += bayGlow;
          }`,
        );
    };
    this.waterMat.customProgramCacheKey = () => 'xone_heritage_bay_water_v4';

    const waterGeo = new THREE.RingGeometry(0.1, 112, 72, 36);
    waterGeo.rotateX(-Math.PI / 2);
    this.waterMesh = new THREE.Mesh(waterGeo, this.waterMat);
    this.waterMesh.position.y = -0.22;
    this.waterMesh.receiveShadow = true;
    this.waterMesh.userData.isWater = true;
    this.waterMesh.layers.enable(2);
    this.group.add(this.waterMesh);

    // Dual upward water-reflection bounce lights illuminating Heritage cliffs, pier & lagoon rim
    this.waterBounceLight = new THREE.PointLight('#f6a861', 2.5, 36, 1.55);
    this.waterBounceLight.position.set(5.4, 0.9, 6.2);
    this.group.add(this.waterBounceLight);

    this.bayCausticLight = new THREE.PointLight('#2dd4bf', 1.6, 30, 1.65);
    this.bayCausticLight.position.set(-6.8, 0.75, 5.4);
    this.group.add(this.bayCausticLight);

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

  private setEnvironmentFromEquirect(tex: THREE.Texture, isExternalFile: boolean): void {
    if (this.disposed) {
      tex.dispose();
      return;
    }
    this.hasExternalSkyTexture = isExternalFile;
    const nextEnv = isExternalFile
      ? this.pmrem.fromEquirectangular(tex)
      : buildProceduralIblRenderTarget(this.pmrem, this.activeSkyPreset, this.activeSpaceTheme, tex);
    this.scene.background = tex;
    this.scene.environment = nextEnv.texture;

    this.currentSkyTexture?.dispose();
    this.currentEnvRT?.dispose();
    this.currentSkyTexture = tex;
    this.currentEnvRT = nextEnv;
  }

  private rebuildProceduralIblForTheme(): void {
    if (this.disposed || this.hasExternalSkyTexture || !this.currentSkyTexture) return;
    const nextEnv = buildProceduralIblRenderTarget(
      this.pmrem,
      this.activeSkyPreset,
      this.activeSpaceTheme,
      this.currentSkyTexture,
    );
    this.scene.environment = nextEnv.texture;
    this.currentEnvRT?.dispose();
    this.currentEnvRT = nextEnv;
  }

  public applySkyPreset(presetId: SkyPresetId): void {
    this.activeSkyPreset = presetId;
    const preset = SKY_PRESET_MAP[presetId] ?? SKY_PRESET_MAP.dong_son_sunset;
    const nonce = ++this.skyLoadNonce;

    // Immediate procedural 360° equirectangular sky & HDR-range PMREM IBL reflection
    const procTex = createProceduralEquirectSky(presetId);
    this.setEnvironmentFromEquirect(procTex, false);

    // Update water hue & shader reflection colors to match sky
    this.refreshWaterLook(presetId);

    // Optionally upgrade to real 4K CC0 equirectangular file if present at assetBaseUrl
    if (this.assetBaseUrl && preset.optionalSkyFile) {
      void loadOptionalSkyTexture(this.assetBaseUrl, preset.optionalSkyFile).then((loadedTex) => {
        if (!loadedTex || this.disposed || nonce !== this.skyLoadNonce) {
          loadedTex?.dispose();
          return;
        }
        this.setEnvironmentFromEquirect(loadedTex, true);
      });
    }
  }

  public applySpaceTheme(theme: SpaceThemeId, currentSkyId?: SkyPresetId): void {
    const themeChanged = this.activeSpaceTheme !== theme;
    this.activeSpaceTheme = theme;
    this.karstGroup.visible = theme === 'heritage_bay' || theme === 'tropical_garden';
    if (themeChanged) {
      this.rebuildProceduralIblForTheme();
    }
    this.refreshWaterLook(currentSkyId ?? this.activeSkyPreset);
    this.updateBeamVisibility();
  }

  private refreshWaterLook(skyId: SkyPresetId): void {
    const sky = SKY_PRESET_MAP[skyId] ?? SKY_PRESET_MAP.dong_son_sunset;

    this.waterUniforms.uSunDir.value
      .set(sky.sunDirection[0], sky.sunDirection[1], sky.sunDirection[2])
      .normalize();
    this.waterUniforms.uSunColor.value.set(sky.sunHex);
    this.waterUniforms.uSkyZenithColor.value.set(sky.zenithHex);
    this.waterUniforms.uSkyHorizonColor.value.set(sky.horizonHex);
    this.waterUniforms.uShallowColor.value.set(sky.waterShallowHex);
    this.waterUniforms.uFresnelColor.value.set(sky.waterFresnelHex);
    this.waterBounceLight.color.set(sky.waterFresnelHex);
    this.bayCausticLight.color.set(sky.waterShallowHex);

    if (this.activeSpaceTheme === 'night_mirror') {
      this.waterMat.color.set('#050912');
      this.waterMat.roughness = 0.04;
      this.waterMat.metalness = 0.85;
      this.waterMat.clearcoatRoughness = 0.035;
      this.waterMat.normalScale.set(0.12, 0.12);
      this.waterMat.envMapIntensity = 2.05;
      this.waterUniforms.uHeritageBoost.value = 0.25;
      this.waterBounceLight.intensity = 1.05;
      this.bayCausticLight.intensity = 0.45;
    } else if (this.activeSpaceTheme === 'concert_arena') {
      this.waterMat.color.set('#09101c');
      this.waterMat.roughness = 0.095;
      this.waterMat.metalness = 0.74;
      this.waterMat.clearcoatRoughness = 0.075;
      this.waterMat.normalScale.set(0.08, 0.08);
      this.waterMat.envMapIntensity = 1.75;
      this.waterUniforms.uHeritageBoost.value = 0.18;
      this.waterBounceLight.intensity = 0.9;
      this.bayCausticLight.intensity = 0.35;
    } else if (this.activeSpaceTheme === 'tropical_garden') {
      this.waterMat.color.set(sky.waterShallowHex);
      this.waterMat.roughness = 0.12;
      this.waterMat.metalness = 0.44;
      this.waterMat.clearcoatRoughness = 0.085;
      this.waterMat.normalScale.set(0.42, 0.42);
      this.waterMat.envMapIntensity = 1.6;
      this.waterUniforms.uHeritageBoost.value = 0.58;
      this.waterBounceLight.intensity = 1.55;
      this.bayCausticLight.intensity = 1.05;
    } else {
      // heritage_bay — heightened HDR IBL mirror gloss, dynamic wave-coupled roughness & sunlit caustics
      const ampNorm = THREE.MathUtils.clamp((this.waveAmplitude - 0.2) / 1.8, 0, 1);
      this.waterMat.color.set(sky.waterDeepHex);
      this.waterMat.roughness = 0.032 + ampNorm * 0.056;
      this.waterMat.metalness = 0.66;
      this.waterMat.clearcoatRoughness = 0.02 + ampNorm * 0.048;
      this.waterMat.specularColor.set(sky.sunHex);
      this.waterMat.normalScale.set(0.4, 0.4);
      this.waterMat.envMapIntensity = 2.65 - ampNorm * 0.25;
      this.waterUniforms.uHeritageBoost.value = 1.0;
      this.waterBounceLight.intensity = 2.85;
      this.bayCausticLight.intensity = 1.75;
    }
  }

  public setWindDirectionDeg(deg: number): void {
    const rad = THREE.MathUtils.degToRad(((deg % 360) + 360) % 360);
    this.windDirX = Math.sin(rad);
    this.windDirZ = -Math.cos(rad);
    this.waterUniforms.uWindDir.value.set(this.windDirX, this.windDirZ);
  }

  public setWaveSpeed(speed: number): void {
    this.waveSpeed = THREE.MathUtils.clamp(speed, 0.2, 2.0);
    this.waterUniforms.uWaveSpeed.value = this.waveSpeed;
  }

  public setWaveAmplitude(amplitude: number): void {
    this.waveAmplitude = THREE.MathUtils.clamp(amplitude, 0.2, 2.0);
    this.waterUniforms.uWaveAmplitude.value = this.waveAmplitude;
    if (this.activeSpaceTheme === 'heritage_bay') {
      const ampNorm = THREE.MathUtils.clamp((this.waveAmplitude - 0.2) / 1.8, 0, 1);
      this.waterMat.roughness = 0.032 + ampNorm * 0.056;
      this.waterMat.clearcoatRoughness = 0.02 + ampNorm * 0.048;
    }
  }

  public syncSunLight(position: THREE.Vector3, color: THREE.Color): void {
    this.waterUniforms.uSunDir.value.copy(position).normalize();
    this.waterUniforms.uSunColor.value.copy(color);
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
    // Animate dual water ripple normal maps smoothly along wind direction, wave speed & amplitude
    if (this.waterAnimEnabled && !reducedMotion) {
      const effectiveSpeed = (0.032 + windStrength * 0.075) * this.waveSpeed;
      this.waterPhase += delta * this.waveSpeed;
      this.waterUniforms.uWaterTime.value = this.waterPhase;

      // Primary swells travel along the wind vector; secondary capillary ripples cross at an oblique angle
      const dirX = this.windDirX;
      const dirZ = this.windDirZ;
      this.waterNormalA.offset.x = (this.waterNormalA.offset.x + delta * effectiveSpeed * dirX) % 1;
      this.waterNormalA.offset.y = (this.waterNormalA.offset.y + delta * effectiveSpeed * dirZ) % 1;

      const crossX = dirX * 0.72 - dirZ * 0.69;
      const crossZ = dirX * 0.69 + dirZ * 0.72;
      this.waterNormalB.offset.x =
        (this.waterNormalB.offset.x - delta * effectiveSpeed * 0.68 * crossX) % 1;
      this.waterNormalB.offset.y =
        (this.waterNormalB.offset.y - delta * effectiveSpeed * 0.68 * crossZ) % 1;

      const waveChop = (0.62 + this.waveSpeed * 0.22) * (0.35 + this.waveAmplitude * 0.65);
      const rippleScale =
        this.activeSpaceTheme === 'night_mirror' || this.activeSpaceTheme === 'concert_arena'
          ? (0.06 + windStrength * 0.08) * waveChop
          : (0.2 + windStrength * 0.42) * waveChop;
      this.waterMat.normalScale.set(rippleScale, rippleScale);
      this.waterMat.clearcoatNormalScale.set(rippleScale * 0.62, rippleScale * 0.62);

      // Dynamic glossy shimmer & dual caustic bounce lighting on Heritage Bay water
      if (this.activeSpaceTheme === 'heritage_bay') {
        const ampNorm = THREE.MathUtils.clamp((this.waveAmplitude - 0.2) / 1.8, 0, 1);
        const glossPulse = Math.sin(this.waterPhase * 2.1) * 0.16 * this.waveAmplitude;
        this.waterMat.envMapIntensity = 2.65 - ampNorm * 0.22 + glossPulse + audioEnergy * 0.3;
        this.waterBounceLight.intensity =
          2.75 + Math.sin(this.waterPhase * 2.1) * 0.46 * this.waveAmplitude + audioEnergy * 0.55;
        this.bayCausticLight.intensity =
          1.65 + Math.cos(this.waterPhase * 1.7 + 0.9) * 0.34 * this.waveAmplitude + audioEnergy * 0.35;
      }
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
    this.waterNormalB.dispose();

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
