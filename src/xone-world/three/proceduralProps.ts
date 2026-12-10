import * as THREE from 'three';
import type { ZoneId } from '../core/types';

export interface ProceduralDioramaHandles {
  islandGroup: THREE.Group;
  hitTargets: THREE.Mesh[];
  zoneRings: Record<ZoneId, THREE.Mesh>;
  zoneAnchors: Record<ZoneId, THREE.Vector3>;
  // Zone containers & optional replaceable placeholders for real GLB mounts
  hubGroup: THREE.Group;
  b2bGroup: THREE.Group;
  studioGroup: THREE.Group;
  aiGroup: THREE.Group;
  heritageGroup: THREE.Group;
  b2bFurniturePlaceholder: THREE.Group;
  studioDeskPlaceholder: THREE.Group;
  heritageDrumPlaceholder: THREE.Group;
  heritageHousePlaceholder: THREE.Group;
  heritageBambooPlaceholder: THREE.Mesh;
  // Hub animated elements
  hubWaveRings: THREE.Mesh[];
  hubVinylDisc: THREE.Group;
  hubEmblem: THREE.Group;
  // B2B Pavilion dynamic lights
  b2bAccentLight: THREE.PointLight;
  b2bLanternMat: THREE.MeshStandardMaterial;
  b2bCanopyStripMat: THREE.MeshStandardMaterial;
  // Audio Studio reactive bars
  eqBars: THREE.Mesh[];
  eqBarMaterials: THREE.MeshStandardMaterial[];
  studioTrimMat: THREE.MeshStandardMaterial;
  // AI Market animated prism & rings
  aiPrismCore: THREE.Mesh;
  aiOuterRings: THREE.Mesh[];
  aiLicenseCards: THREE.Mesh[];
  // Heritage Sanctuary animated Dong Son drum & Lac birds
  dongSonDrumTop: THREE.Group;
  lacBirdsGroup: THREE.Group;
  heritageGlowLight: THREE.PointLight;
  // Ambient floating debris & stars
  floatingRocks: THREE.InstancedMesh;
  floatingRockBaseTransforms: Array<{ pos: THREE.Vector3; rot: THREE.Euler; scale: number; phase: number }>;
  starPoints: THREE.Points;
  textures: THREE.Texture[];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function createDongSonDrumFaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Rich bronze radial base
  const rad = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.5);
  rad.addColorStop(0, '#facc15');
  rad.addColorStop(0.24, '#ca8a04');
  rad.addColorStop(0.65, '#854d0e');
  rad.addColorStop(0.92, '#5c3409');
  rad.addColorStop(1, '#3b2106');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // Concentric engraved bands
  const radii = [68, 92, 134, 178, 212, 236];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx % 2 === 0 ? '#fde047' : 'rgba(254, 240, 138, 0.52)';
    ctx.lineWidth = idx === 0 ? 3.5 : 2;
    ctx.stroke();
  });

  // 12-ray central Dong Son sun star
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#fef08a';
  const rays = 12;
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(7, -28);
    ctx.lineTo(0, -64);
    ctx.lineTo(-7, -28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#facc15';
  ctx.fill();
  ctx.strokeStyle = '#713f12';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Concentric geometric comb ticks
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 98, Math.sin(a) * 98);
    ctx.lineTo(Math.cos(a) * 126, Math.sin(a) * 126);
    ctx.stroke();
  }

  // Stylized Lac bird silhouettes flying counterclockwise around outer heritage band
  const birdCount = 8;
  ctx.strokeStyle = '#fef08a';
  ctx.fillStyle = '#fde047';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < birdCount; i += 1) {
    const a = (i / birdCount) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -156);
    // Wing & sleek beak motif
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.quadraticCurveTo(-2, -10, 18, 0);
    ctx.quadraticCurveTo(2, 6, -18, 2);
    ctx.fill();
    // Crest feather
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(24, -7);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createVinylTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#090e17';
  ctx.fillRect(0, 0, size, size);

  for (let r = 84; r < 248; r += 4) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 16 === 0 ? 'rgba(148, 163, 184, 0.22)' : 'rgba(51, 65, 85, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Center XONE Emerald label
  ctx.beginPath();
  ctx.arc(cx, cy, 78, 0, Math.PI * 2);
  ctx.fillStyle = '#059669';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#070d16';
  ctx.fill();

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createConsoleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0c1524';
  ctx.fillRect(0, 0, 512, 256);

  // Channel strips
  for (let i = 0; i < 12; i += 1) {
    const x = 22 + i * 40;
    ctx.fillStyle = '#152236';
    ctx.fillRect(x, 18, 30, 220);

    // Rotary knobs
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(x + 15, 42, 7, 0, Math.PI * 2);
    ctx.arc(x + 15, 68, 7, 0, Math.PI * 2);
    ctx.fill();

    // Mini LED meter
    ctx.fillStyle = i < 4 ? '#10b981' : i < 8 ? '#2dd4bf' : '#facc15';
    ctx.fillRect(x + 11, 90, 8, 28);

    // Fader slot
    ctx.fillStyle = '#070d16';
    ctx.fillRect(x + 13, 130, 4, 88);

    // Fader cap indicator
    const fy = 148 + ((i * 19) % 52);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 6, fy, 18, 10);
  }

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createWoodSlatsTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2d1c12';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = x % 32 === 0 ? '#6b4226' : '#57341d';
    ctx.fillRect(x + 2, 0, 12, 256);
    ctx.fillStyle = 'rgba(255, 220, 175, 0.08)';
    ctx.fillRect(x + 3, 0, 2, 256);
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 2, 1);
}

function createIslandDeckTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.52);
  grad.addColorStop(0, '#132234');
  grad.addColorStop(0.55, '#0d1726');
  grad.addColorStop(1, '#08101c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric architectural rings
  [120, 240, 360, 455].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Diagonal emerald circuit conduits to 4 quadrant zones
  const quadrants = [
    [-250, -210],
    [250, -210],
    [-250, 210],
    [250, 210],
  ];
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.42)';
  ctx.lineWidth = 4;
  quadrants.forEach(([qx, qy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + qx, cy + qy);
    ctx.stroke();
  });

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createContactShadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
  g.addColorStop(0, 'rgba(2, 6, 14, 0.72)');
  g.addColorStop(0.6, 'rgba(2, 6, 14, 0.28)');
  g.addColorStop(1, 'rgba(2, 6, 14, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createXEmblemGroup(): THREE.Group {
  const group = new THREE.Group();

  const barGeo = new THREE.BoxGeometry(0.32, 2.05, 0.28);
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.85,
    roughness: 0.18,
  });
  const emeraldMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 0.85,
    metalness: 0.65,
    roughness: 0.22,
  });

  const barA = new THREE.Mesh(barGeo, obsidianMat);
  barA.rotation.z = Math.PI / 4;
  barA.castShadow = true;

  const barB = new THREE.Mesh(barGeo, emeraldMat);
  barB.rotation.z = -Math.PI / 4;
  barB.position.z = 0.06;
  barB.castShadow = true;

  // Inner golden diamond core
  const coreGeo = new THREE.OctahedronGeometry(0.28, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.6,
    metalness: 0.9,
    roughness: 0.15,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.z = 0.03;

  // Outer delicate halo ring
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.035, 12, 48),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.7,
      metalness: 0.7,
      roughness: 0.25,
    }),
  );

  group.add(barA, barB, core, halo);
  return group;
}

export function buildProceduralDiorama(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): ProceduralDioramaHandles {
  const islandGroup = new THREE.Group();
  const hitTargets: THREE.Mesh[] = [];
  const textures: THREE.Texture[] = [];

  const deckTex = createIslandDeckTexture(maxAnisotropy);
  const woodTex = createWoodSlatsTexture(maxAnisotropy);
  const vinylTex = createVinylTexture(maxAnisotropy);
  const consoleTex = createConsoleTexture(maxAnisotropy);
  const drumTex = createDongSonDrumFaceTexture(maxAnisotropy);
  const shadowTex = createContactShadowTexture(maxAnisotropy);
  textures.push(deckTex, woodTex, vinylTex, consoleTex, drumTex, shadowTex);

  const zonePositions: Record<ZoneId, THREE.Vector3> = {
    hub: new THREE.Vector3(0, 0, 0),
    b2b_spaces: new THREE.Vector3(-5.2, 0, -4.3),
    audio_studio: new THREE.Vector3(5.2, 0, -4.3),
    ai_market: new THREE.Vector3(-5.2, 0, 4.3),
    ben_trong_dong: new THREE.Vector3(5.2, 0, 4.3),
  };

  const zoneAnchors: Record<ZoneId, THREE.Vector3> = {
    hub: new THREE.Vector3(0, 4.2, 0),
    b2b_spaces: new THREE.Vector3(-5.2, 3.6, -4.3),
    audio_studio: new THREE.Vector3(5.2, 3.4, -4.3),
    ai_market: new THREE.Vector3(-5.2, 4.1, 4.3),
    ben_trong_dong: new THREE.Vector3(5.2, 3.7, 4.3),
  };

  // =========================================================================
  // 1. FLOATING TECH-HERITAGE ISLAND BASE (Multi-tiered composite geometry)
  // =========================================================================
  const deckGeo = new THREE.CylinderGeometry(10.8, 11.4, 0.72, 16);
  const deckMat = new THREE.MeshStandardMaterial({
    map: deckTex,
    roughness: 0.62,
    metalness: 0.25,
  });
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.position.y = -0.36;
  deckMesh.receiveShadow = true;
  islandGroup.add(deckMesh);

  // Outer emerald trim ring around island perimeter
  const rimRing = new THREE.Mesh(
    new THREE.TorusGeometry(10.95, 0.08, 12, 64),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.8,
    }),
  );
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = -0.02;
  islandGroup.add(rimRing);

  // Sculpted basalt-obsidian floating underbelly (tapered faceted rock)
  const underbellyMat = new THREE.MeshStandardMaterial({
    color: 0x0b1320,
    roughness: 0.88,
    metalness: 0.14,
    flatShading: true,
  });
  const underCone = new THREE.Mesh(new THREE.ConeGeometry(10.8, 5.4, 12), underbellyMat);
  underCone.rotation.x = Math.PI;
  underCone.position.y = -3.4;
  islandGroup.add(underCone);

  const subCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x064e3b,
    emissive: 0x10b981,
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.65,
    flatShading: true,
  });
  const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.7, 0), subCrystalMat);
  coreCrystal.scale.set(1, 1.8, 1);
  coreCrystal.position.y = -5.7;
  islandGroup.add(coreCrystal);

  // Illuminated energy conduit strips connecting Center Hub to 4 quadrants
  const conduitMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.6,
  });
  (['b2b_spaces', 'audio_studio', 'ai_market', 'ben_trong_dong'] as ZoneId[]).forEach((zid) => {
    const pos = zonePositions[zid];
    const len = pos.length() - 2.1;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, len), conduitMat);
    strip.position.set(pos.x * 0.5, 0.02, pos.z * 0.5);
    strip.lookAt(pos.x, 0.02, pos.z);
    islandGroup.add(strip);
  });

  // =========================================================================
  // 2. ZONE SELECTION RINGS & INVISIBLE LAYER-1 RAYCAST HIT TARGETS
  // =========================================================================
  const zoneRings = {} as Record<ZoneId, THREE.Mesh>;
  const zoneHitRadii: Record<ZoneId, number> = {
    hub: 2.5,
    b2b_spaces: 3.1,
    audio_studio: 3.0,
    ai_market: 2.8,
    ben_trong_dong: 3.3,
  };

  (Object.keys(zonePositions) as ZoneId[]).forEach((zid) => {
    const pos = zonePositions[zid];
    const radius = zoneHitRadii[zid];
    const isHeritage = zid === 'ben_trong_dong';

    // Grounded contact shadow disc
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 2.35, radius * 2.35),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.52,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(pos.x, 0.025, pos.z);
    islandGroup.add(shadowPlane);

    // Interactive zone highlight ring
    const ringMat = new THREE.MeshStandardMaterial({
      color: isHeritage ? 0xfacc15 : 0x10b981,
      emissive: isHeritage ? 0xca8a04 : 0x10b981,
      emissiveIntensity: zid === 'hub' ? 1.15 : 0.35,
      roughness: 0.25,
      metalness: 0.7,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.055, 10, 48), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(pos.x, 0.05, pos.z);
    islandGroup.add(ring);
    zoneRings[zid] = ring;

    // Invisible simplified raycast target on Layer 1
    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 4.2, 12),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitMesh.position.set(pos.x, 2.0, pos.z);
    hitMesh.userData.zoneId = zid;
    hitMesh.layers.set(1);
    islandGroup.add(hitMesh);
    hitTargets.push(hitMesh);
  });

  // =========================================================================
  // 3. CENTER HUB ('hub') — Octagonal plinth, soundwave rings, vinyl & X totem
  // =========================================================================
  const hubGroup = new THREE.Group();
  hubGroup.position.copy(zonePositions.hub);

  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x111c2d,
    roughness: 0.35,
    metalness: 0.65,
  });
  const plinthTier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.45, 0.32, 8), plinthMat);
  plinthTier1.position.y = 0.16;
  plinthTier1.castShadow = true;
  plinthTier1.receiveShadow = true;

  const plinthTier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.85, 0.26, 8), plinthMat);
  plinthTier2.position.y = 0.45;
  plinthTier2.castShadow = true;
  plinthTier2.receiveShadow = true;

  const plinthGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(1.7, 1.7, 0.06, 8),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.0,
      roughness: 0.2,
    }),
  );
  plinthGlow.position.y = 0.33;
  hubGroup.add(plinthTier1, plinthTier2, plinthGlow);

  // 3 Concentric holographic soundwave rings
  const hubWaveRings: THREE.Mesh[] = [];
  [1.25, 1.75, 2.25].forEach((r, idx) => {
    const waveRing = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.032, 10, 48),
      new THREE.MeshStandardMaterial({
        color: idx === 1 ? 0x34d399 : 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.78 - idx * 0.14,
      }),
    );
    waveRing.rotation.x = Math.PI / 2;
    waveRing.position.y = 0.72 + idx * 0.14;
    hubGroup.add(waveRing);
    hubWaveRings.push(waveRing);
  });

  // Floating stylized vinyl disc + metallic tonearm
  const hubVinylDisc = new THREE.Group();
  hubVinylDisc.position.y = 1.08;
  const vinylMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 0.06, 40),
    new THREE.MeshStandardMaterial({
      map: vinylTex,
      roughness: 0.22,
      metalness: 0.55,
    }),
  );
  vinylMesh.castShadow = true;
  hubVinylDisc.add(vinylMesh);
  hubGroup.add(hubVinylDisc);

  // Tonearm mounted on side of plinth
  const armBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.45, 16),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 }),
  );
  armBase.position.set(1.32, 0.78, 0.62);
  const armRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1.05, 8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.18 }),
  );
  armRod.rotation.z = Math.PI / 2.25;
  armRod.rotation.y = 0.55;
  armRod.position.set(0.95, 1.06, 0.36);
  hubGroup.add(armBase, armRod);

  // Iconic floating X emblem totem
  const hubEmblem = createXEmblemGroup();
  hubEmblem.position.y = 2.65;
  hubGroup.add(hubEmblem);
  islandGroup.add(hubGroup);

  // =========================================================================
  // 4. NORTH-WEST PAVILION ('b2b_spaces') — Modern glass-and-wood venue booth
  // =========================================================================
  const b2bGroup = new THREE.Group();
  b2bGroup.position.copy(zonePositions.b2b_spaces);
  b2bGroup.rotation.y = Math.PI * 0.22;

  const woodDeck = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.24, 3.6),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.65, metalness: 0.08 }),
  );
  woodDeck.position.y = 0.12;
  woodDeck.receiveShadow = true;
  woodDeck.castShadow = true;
  b2bGroup.add(woodDeck);

  // Acoustic slatted back wall
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(4.1, 2.35, 0.16),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.58, metalness: 0.1 }),
  );
  backWall.position.set(0, 1.38, -1.55);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  b2bGroup.add(backWall);

  // Glass side partition
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x99f6e4,
    roughness: 0.12,
    metalness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.28 : 0.92,
    depthWrite: false,
  });
  const glassWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.25, 3.1), glassMat);
  glassWall.position.set(-2.05, 1.35, 0);
  glassWall.renderOrder = 2;
  b2bGroup.add(glassWall);

  // Sleek timber canopy roof + dynamic accent light strip
  const roofMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.65, 0.18, 3.85),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.4 }),
  );
  roofMesh.position.set(0, 2.62, -0.05);
  roofMesh.castShadow = true;
  b2bGroup.add(roofMesh);

  const b2bCanopyStripMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const canopyStrip = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.06, 0.09), b2bCanopyStripMat);
  canopyStrip.position.set(0, 2.52, 1.78);
  b2bGroup.add(canopyStrip);

  // Support pillars
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.28 });
  [
    [-2.05, 1.65],
    [2.05, 1.65],
    [2.05, -1.55],
  ].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 12), pillarMat);
    p.position.set(px, 1.4, pz);
    p.castShadow = true;
    b2bGroup.add(p);
  });

  // Cozy cafe table + glowing table lamp + 2 modern chairs (replaceable by cafe-set.glb)
  const b2bFurniturePlaceholder = new THREE.Group();
  const tableTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.07, 24),
    new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.42, metalness: 0.1 }),
  );
  tableTop.position.set(0, 0.94, 0.15);
  tableTop.castShadow = true;
  const tableStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.24, 0.72, 14), pillarMat);
  tableStem.position.set(0, 0.56, 0.15);
  b2bFurniturePlaceholder.add(tableTop, tableStem);

  const b2bLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const tableLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.24, 16), b2bLanternMat);
  tableLamp.position.set(0, 1.1, 0.15);
  b2bFurniturePlaceholder.add(tableLamp);

  // 2 Hanging warm pendant lanterns (always kept)
  [-1.0, 1.0].forEach((lx) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 6), pillarMat);
    cord.position.set(lx, 2.26, 0.2);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), b2bLanternMat);
    bulb.position.set(lx, 1.94, 0.2);
    b2bGroup.add(cord, bulb);
  });

  // 2 Minimal lounge seats
  [-1.12, 1.12].forEach((cx) => {
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.12, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x1e3a34, roughness: 0.78 }),
    );
    seat.position.set(cx, 0.62, 0.18);
    const backrest = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.52, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x1e3a34, roughness: 0.78 }),
    );
    backrest.position.set(cx + (cx < 0 ? -0.26 : 0.26), 0.9, 0.18);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.44, 8), pillarMat);
    leg.position.set(cx, 0.4, 0.18);
    b2bFurniturePlaceholder.add(seat, backrest, leg);
  });
  b2bGroup.add(b2bFurniturePlaceholder);

  // Dynamic overhead accent point light for B2B industry & time-of-day shifts
  const b2bAccentLight = new THREE.PointLight(0xf59e0b, 3.2, 9.5, 1.6);
  b2bAccentLight.position.set(0, 2.25, 0.35);
  b2bGroup.add(b2bAccentLight);
  islandGroup.add(b2bGroup);

  // =========================================================================
  // 5. NORTH-EAST STUDIO ('audio_studio') — Mixing console, monitors & 12 EQ bars
  // =========================================================================
  const studioGroup = new THREE.Group();
  studioGroup.position.copy(zonePositions.audio_studio);
  studioGroup.rotation.y = -Math.PI * 0.22;

  const studioStage = new THREE.Mesh(
    new THREE.CylinderGeometry(2.65, 2.85, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f1a2a, roughness: 0.45, metalness: 0.5 }),
  );
  studioStage.position.y = 0.12;
  studioStage.receiveShadow = true;
  studioGroup.add(studioStage);

  // Mixing desk chassis + angled control surface (replaceable by dj-studio-booth.glb)
  const studioDeskPlaceholder = new THREE.Group();
  const deskBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 0.82, 1.25),
    new THREE.MeshStandardMaterial({ color: 0x142033, roughness: 0.38, metalness: 0.55 }),
  );
  deskBody.position.set(0, 0.65, 0.45);
  deskBody.castShadow = true;
  deskBody.receiveShadow = true;

  const consoleSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(2.65, 1.08),
    new THREE.MeshStandardMaterial({
      map: consoleTex,
      roughness: 0.3,
      metalness: 0.4,
      emissive: 0x064e3b,
      emissiveIntensity: 0.35,
    }),
  );
  consoleSurface.rotation.x = -Math.PI / 2 + 0.24;
  consoleSurface.position.set(0, 1.09, 0.47);
  studioDeskPlaceholder.add(deskBody, consoleSurface);
  studioGroup.add(studioDeskPlaceholder);

  // Studio acoustic trim strip (brightens on Master BS.1770-5)
  const studioTrimMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x10b981,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.06, 0.06), studioTrimMat);
  deskTrim.position.set(0, 1.05, 1.08);
  studioDeskPlaceholder.add(deskTrim);

  // Twin angled studio monitors on stands
  [-1.72, 1.72].forEach((mx) => {
    const monGroup = new THREE.Group();
    monGroup.position.set(mx, 0.24, -0.35);
    monGroup.rotation.y = mx < 0 ? 0.36 : -0.36;

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 1.1, 12), pillarMat);
    stand.position.y = 0.55;
    const cabinet = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.92, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5, metalness: 0.3 }),
    );
    cabinet.position.y = 1.52;
    cabinet.castShadow = true;

    const woofer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.16, 0.06, 20),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.5 }),
    );
    woofer.rotation.x = Math.PI / 2;
    woofer.position.set(0, 1.36, 0.27);

    const tweeter = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.5 }),
    );
    tweeter.position.set(0, 1.74, 0.27);

    monGroup.add(stand, cabinet, woofer, tweeter);
    studioGroup.add(monGroup);
  });

  // 12 live 3D EQ spectrum bars behind mixing desk
  const eqBars: THREE.Mesh[] = [];
  const eqBarMaterials: THREE.MeshStandardMaterial[] = [];
  const eqBackPanel = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 2.3, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x0b1424, roughness: 0.55, metalness: 0.35 }),
  );
  eqBackPanel.position.set(0, 1.38, -1.15);
  eqBackPanel.castShadow = true;
  studioGroup.add(eqBackPanel);

  for (let i = 0; i < 12; i += 1) {
    const barMat = new THREE.MeshStandardMaterial({
      color: i < 3 ? 0x10b981 : i < 6 ? 0x2dd4bf : i < 9 ? 0x34d399 : 0xfacc15,
      emissive: i < 9 ? 0x10b981 : 0xca8a04,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.45,
    });
    const barGeo = new THREE.BoxGeometry(0.16, 1.0, 0.14);
    // Shift geometry pivot to bottom so scale.y grows cleanly upward
    barGeo.translate(0, 0.5, 0);
    const bar = new THREE.Mesh(barGeo, barMat);
    bar.position.set(-1.32 + i * 0.24, 0.42, -1.0);
    bar.scale.y = 0.4;
    studioGroup.add(bar);
    eqBars.push(bar);
    eqBarMaterials.push(barMat);
  }
  islandGroup.add(studioGroup);

  // =========================================================================
  // 6. SOUTH-WEST INNOVATION TOWER ('ai_market') — Prism core, gold rings & cards
  // =========================================================================
  const aiGroup = new THREE.Group();
  aiGroup.position.copy(zonePositions.ai_market);

  const aiDais1 = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.35, 0.28, 6),
    new THREE.MeshStandardMaterial({ color: 0x111d30, roughness: 0.38, metalness: 0.6 }),
  );
  aiDais1.position.y = 0.14;
  aiDais1.receiveShadow = true;
  const aiDais2 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.6, 0.24, 6),
    new THREE.MeshStandardMaterial({ color: 0x17263d, roughness: 0.3, metalness: 0.7 }),
  );
  aiDais2.position.y = 0.4;
  aiGroup.add(aiDais1, aiDais2);

  // Crystalline prism core
  const aiPrismCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.95, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.65,
      roughness: 0.12,
      metalness: 0.25,
      clearcoat: 1.0,
      transmission: isSoftwareGl ? 0 : 0.45,
      transparent: true,
      opacity: isSoftwareGl ? 0.85 : 0.96,
    }),
  );
  aiPrismCore.scale.set(0.85, 1.5, 0.85);
  aiPrismCore.position.y = 2.05;
  aiPrismCore.castShadow = true;
  aiGroup.add(aiPrismCore);

  // Brushed-gold orbital rings
  const aiOuterRings: THREE.Mesh[] = [];
  const goldRingMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x92400e,
    emissiveIntensity: 0.35,
    metalness: 0.92,
    roughness: 0.16,
  });
  [1.45, 1.85].forEach((r, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 12, 48), goldRingMat);
    ring.position.y = 2.05;
    ring.rotation.x = idx === 0 ? Math.PI / 3 : -Math.PI / 3.2;
    ring.rotation.y = idx * 0.9;
    aiGroup.add(ring);
    aiOuterRings.push(ring);
  });

  // 4 floating translucent holographic license cards (79k / 290k / 1tr9 / 9tr9)
  const aiLicenseCards: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const isTop = i === 3;
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.96, 0.04),
      new THREE.MeshStandardMaterial({
        color: isTop ? 0xfacc15 : 0x34d399,
        emissive: isTop ? 0xca8a04 : 0x059669,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.72,
        roughness: 0.18,
        metalness: 0.5,
      }),
    );
    const angle = (i / 4) * Math.PI * 2;
    card.position.set(Math.cos(angle) * 2.15, 1.7 + (i % 2) * 0.45, Math.sin(angle) * 2.15);
    card.lookAt(0, card.position.y, 0);
    aiGroup.add(card);
    aiLicenseCards.push(card);
  }
  islandGroup.add(aiGroup);

  // =========================================================================
  // 7. SOUTH-EAST HERITAGE SANCTUARY ('ben_trong_dong') — Dong Son Drum,
  //    curved-roof Lac Viet stilt house, circling Lac birds & bamboo grove
  // =========================================================================
  const heritageGroup = new THREE.Group();
  heritageGroup.position.copy(zonePositions.ben_trong_dong);

  // Terraced stone pedestal
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x262421,
    roughness: 0.82,
    metalness: 0.12,
  });
  const terrace1 = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.1, 0.24, 16), stoneMat);
  terrace1.position.y = 0.12;
  terrace1.receiveShadow = true;

  const terrace2 = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.8, 0.26, 16), stoneMat);
  terrace2.position.set(-0.35, 0.36, 0.25);
  terrace2.receiveShadow = true;
  heritageGroup.add(terrace1, terrace2);

  // Gentle glowing river embankment ribbon wrapping the southern edge
  const riverRibbon = new THREE.Mesh(
    new THREE.TorusGeometry(2.98, 0.12, 10, 32, Math.PI * 0.92),
    new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      emissive: 0x10b981,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.35,
    }),
  );
  riverRibbon.rotation.x = Math.PI / 2;
  riverRibbon.rotation.z = -0.35;
  riverRibbon.position.y = 0.08;
  heritageGroup.add(riverRibbon);

  // Grand Dong Son Bronze Drum centerpiece (LatheGeometry waisted bronze profile)
  const drumGroup = new THREE.Group();
  drumGroup.position.set(-0.35, 0.48, 0.25);

  const drumProfile = [
    new THREE.Vector2(0.86, 0.0),
    new THREE.Vector2(0.76, 0.26),
    new THREE.Vector2(0.62, 0.62),
    new THREE.Vector2(0.72, 0.98),
    new THREE.Vector2(1.06, 1.32),
    new THREE.Vector2(1.08, 1.44),
    new THREE.Vector2(1.0, 1.44),
  ];
  const bronzeBodyMat = new THREE.MeshStandardMaterial({
    color: 0xb47b2b,
    metalness: 0.88,
    roughness: 0.28,
  });
  const drumBody = new THREE.Mesh(new THREE.LatheGeometry(drumProfile, 36), bronzeBodyMat);
  drumBody.castShadow = true;
  drumBody.receiveShadow = true;
  drumGroup.add(drumBody);

  // 4 Decorative braided bronze loop handles on drum waist
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.032, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.22 }),
    );
    handle.position.set(Math.cos(a) * 0.84, 1.05, Math.sin(a) * 0.84);
    handle.rotation.y = -a + Math.PI / 2;
    drumGroup.add(handle);
  }

  // Rotating embossed Dong Son sun-ray drum face
  const dongSonDrumTop = new THREE.Group();
  dongSonDrumTop.position.y = 1.45;
  const drumFace = new THREE.Mesh(
    new THREE.CylinderGeometry(1.04, 1.04, 0.04, 40),
    new THREE.MeshStandardMaterial({
      map: drumTex,
      metalness: 0.82,
      roughness: 0.24,
      emissive: 0x713f12,
      emissiveIntensity: 0.35,
    }),
  );
  dongSonDrumTop.add(drumFace);
  drumGroup.add(dongSonDrumTop);
  heritageGroup.add(drumGroup);

  // Curved-roof Lac Viet wooden stilt house silhouette behind drum
  const stiltHouse = new THREE.Group();
  stiltHouse.position.set(1.28, 0.24, -1.05);
  stiltHouse.rotation.y = -0.58;

  const timberMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.68, metalness: 0.08 });
  const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x452b18, roughness: 0.72, metalness: 0.12 });

  // 4 raised stilts
  [
    [-0.58, -0.4],
    [0.58, -0.4],
    [-0.58, 0.4],
    [0.58, 0.4],
  ].forEach(([sx, sz]) => {
    const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.72, 8), timberMat);
    stilt.position.set(sx, 0.36, sz);
    stilt.castShadow = true;
    stiltHouse.add(stilt);
  });

  const houseDeck = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.1, 1.05), timberMat);
  houseDeck.position.y = 0.74;
  const houseWalls = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.68, 0.86), timberMat);
  houseWalls.position.y = 1.12;
  houseWalls.castShadow = true;

  // Warm lantern glow window inside stilt house
  const houseWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.28),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
    }),
  );
  houseWindow.position.set(0, 1.14, 0.44);

  // Sweeping curved Lac Viet saddle roof (boat-curve inspired ridge)
  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.78), darkRoofMat);
  roofLeft.position.set(0, 1.66, -0.26);
  roofLeft.rotation.x = 0.56;
  roofLeft.castShadow = true;

  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.78), darkRoofMat);
  roofRight.position.set(0, 1.66, 0.26);
  roofRight.rotation.x = -0.56;
  roofRight.castShadow = true;

  const ridgeBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 2.08, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.3 }),
  );
  ridgeBeam.rotation.z = Math.PI / 2;
  ridgeBeam.position.y = 1.88;

  stiltHouse.add(houseDeck, houseWalls, houseWindow, roofLeft, roofRight, ridgeBeam);
  heritageGroup.add(stiltHouse);

  // Bamboo grove using InstancedMesh with subtle scale & color variation
  const bambooCount = 24;
  const bambooGeo = new THREE.CylinderGeometry(0.032, 0.044, 1.9, 7);
  bambooGeo.translate(0, 0.95, 0);
  const bambooMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    roughness: 0.55,
    metalness: 0.08,
  });
  const bambooInst = new THREE.InstancedMesh(bambooGeo, bambooMat, bambooCount);
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();
  for (let i = 0; i < bambooCount; i += 1) {
    const clusterAngle = -0.85 + (i / bambooCount) * 2.1;
    const r = 2.15 + ((i * 37) % 100) / 170;
    dummy.position.set(Math.cos(clusterAngle) * r, 0.16, Math.sin(clusterAngle) * r - 0.15);
    dummy.rotation.set(
      (((i * 17) % 10) - 5) * 0.025,
      (i * 0.7) % Math.PI,
      (((i * 23) % 10) - 5) * 0.025,
    );
    const s = 0.8 + ((i * 29) % 45) / 100;
    dummy.scale.set(1, s, 1);
    dummy.updateMatrix();
    bambooInst.setMatrixAt(i, dummy.matrix);
    colorTmp.setHSL(0.41 + (i % 5) * 0.012, 0.56, 0.34 + (i % 4) * 0.04);
    bambooInst.setColorAt(i, colorTmp);
  }
  bambooInst.instanceMatrix.needsUpdate = true;
  if (bambooInst.instanceColor) bambooInst.instanceColor.needsUpdate = true;
  bambooInst.computeBoundingSphere();
  heritageGroup.add(bambooInst);

  // Graceful stylized Lac birds circling peacefully overhead
  const lacBirdsGroup = new THREE.Group();
  lacBirdsGroup.position.set(-0.2, 3.1, 0.15);
  const birdMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xca8a04,
    emissiveIntensity: 0.55,
    metalness: 0.85,
    roughness: 0.2,
  });

  for (let i = 0; i < 4; i += 1) {
    const bird = new THREE.Group();
    const angle = (i / 4) * Math.PI * 2;
    const orbitR = 1.75 + (i % 2) * 0.35;

    const body = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.44, 6), birdMat);
    body.rotation.x = Math.PI / 2;
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.025, 0.14), birdMat);
    wingL.position.set(-0.22, 0.04, 0.02);
    wingL.rotation.z = 0.18;
    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.025, 0.14), birdMat);
    wingR.position.set(0.22, 0.04, 0.02);
    wingR.rotation.z = -0.18;

    bird.add(body, wingL, wingR);
    bird.position.set(Math.cos(angle) * orbitR, (i % 2) * 0.28, Math.sin(angle) * orbitR);
    bird.rotation.y = -angle;
    lacBirdsGroup.add(bird);
  }
  heritageGroup.add(lacBirdsGroup);

  // Warm Heritage Gold point light bathing the Dong Son drum
  const heritageGlowLight = new THREE.PointLight(0xfacc15, 3.6, 10.5, 1.5);
  heritageGlowLight.position.set(-0.35, 3.1, 0.35);
  heritageGroup.add(heritageGlowLight);

  islandGroup.add(heritageGroup);

  // =========================================================================
  // 8. ATMOSPHERIC PERIMETER — Floating basalt islets & distant starlight
  // =========================================================================
  const rockCount = 26;
  const rockGeo = new THREE.DodecahedronGeometry(0.55, 0);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x0f1a2a,
    roughness: 0.86,
    metalness: 0.18,
    flatShading: true,
  });
  const floatingRocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  const floatingRockBaseTransforms: Array<{
    pos: THREE.Vector3;
    rot: THREE.Euler;
    scale: number;
    phase: number;
  }> = [];

  for (let i = 0; i < rockCount; i += 1) {
    const a = (i / rockCount) * Math.PI * 2;
    const dist = 14.5 + ((i * 53) % 90) / 10;
    const y = -3.8 + ((i * 31) % 60) / 10;
    const scale = 0.45 + ((i * 19) % 100) / 85;
    const pos = new THREE.Vector3(Math.cos(a) * dist, y, Math.sin(a) * dist);
    const rot = new THREE.Euler(i * 0.5, i * 0.9, i * 0.3);
    floatingRockBaseTransforms.push({ pos, rot, scale, phase: i * 0.65 });

    dummy.position.copy(pos);
    dummy.rotation.copy(rot);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    floatingRocks.setMatrixAt(i, dummy.matrix);
  }
  floatingRocks.instanceMatrix.needsUpdate = true;
  floatingRocks.frustumCulled = false;
  islandGroup.add(floatingRocks);

  // Distant emerald & warm gold starlight particles
  const starCount = 340;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const cEmerald = new THREE.Color('#34d399');
  const cGold = new THREE.Color('#facc15');
  const cSlate = new THREE.Color('#cbd5e1');

  for (let i = 0; i < starCount; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const r = 16 + Math.random() * 28;
    starPositions[i * 3] = Math.cos(theta) * r;
    starPositions[i * 3 + 1] = -4 + Math.random() * 22;
    starPositions[i * 3 + 2] = Math.sin(theta) * r;

    const pick = i % 7 === 0 ? cGold : i % 3 === 0 ? cEmerald : cSlate;
    starColors[i * 3] = pick.r;
    starColors[i * 3 + 1] = pick.g;
    starColors[i * 3 + 2] = pick.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.14,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    sizeAttenuation: true,
  });
  const starPoints = new THREE.Points(starGeo, starMat);
  islandGroup.add(starPoints);

  return {
    islandGroup,
    hitTargets,
    zoneRings,
    zoneAnchors,
    hubGroup,
    b2bGroup,
    studioGroup,
    aiGroup,
    heritageGroup,
    b2bFurniturePlaceholder,
    studioDeskPlaceholder,
    heritageDrumPlaceholder: drumGroup,
    heritageHousePlaceholder: stiltHouse,
    heritageBambooPlaceholder: bambooInst,
    hubWaveRings,
    hubVinylDisc,
    hubEmblem,
    b2bAccentLight,
    b2bLanternMat,
    b2bCanopyStripMat,
    eqBars,
    eqBarMaterials,
    studioTrimMat,
    aiPrismCore,
    aiOuterRings,
    aiLicenseCards,
    dongSonDrumTop,
    lacBirdsGroup,
    heritageGlowLight,
    floatingRocks,
    floatingRockBaseTransforms,
    starPoints,
    textures,
  };
}
