import * as THREE from 'three';
import type {
  B2bVariantId,
  HeritageVariantId,
  HubVariantId,
  SpaceThemeId,
  ZoneId,
} from '../core/types';
import type { FoliageWindSystem } from './foliageWindSystem';

export interface SlotMountTarget {
  container: THREE.Group;
  placeholder?: THREE.Object3D;
  localPosition?: [number, number, number];
  localRotationY?: number;
}

export interface ProceduralDioramaHandles {
  islandGroup: THREE.Group;
  heritageGroup: THREE.Group;
  hitTargets: THREE.Mesh[];
  zoneRings: Record<ZoneId, THREE.Mesh>;
  zoneAnchors: Record<ZoneId, THREE.Vector3>;
  placeholderSlots: Partial<Record<string, THREE.Object3D>>;
  slotMountMap: Record<string, SlotMountTarget>;
  // Hub animated elements & variants
  hubVariants: Record<HubVariantId, THREE.Group>;
  hubWaveRings: THREE.Mesh[];
  hubVinylDisc: THREE.Group;
  hubDrones: THREE.Group[];
  hubLotusCrown: THREE.Group;
  // B2B Pavilion dynamic lights & variants
  b2bVariants: Record<B2bVariantId, THREE.Group>;
  b2bAccentLight: THREE.PointLight;
  b2bCanopyStripMat: THREE.MeshStandardMaterial;
  b2bLanternMat: THREE.MeshStandardMaterial;
  // Audio Studio reactive bars
  eqBars: THREE.Mesh[];
  eqBarMaterials: THREE.MeshStandardMaterial[];
  studioTrimMat: THREE.MeshStandardMaterial;
  // AI Market animated prism & rings
  aiPrismCore: THREE.Mesh;
  aiOuterRings: THREE.Mesh[];
  aiLicenseCards: THREE.Mesh[];
  // Heritage Sanctuary variants & animated drum
  heritageVariants: Record<HeritageVariantId, THREE.Group>;
  dongSonDrumTop: THREE.Group;
  heritageBeaconFlame: THREE.Mesh;
  heritageGlowLight: THREE.PointLight;
  // Space-theme extra tropical garden layer
  tropicalGardenExtras: THREE.Group;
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

  const rad = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.5);
  rad.addColorStop(0, '#fef08a');
  rad.addColorStop(0.22, '#eab308');
  rad.addColorStop(0.62, '#92400e');
  rad.addColorStop(0.9, '#5c3409');
  rad.addColorStop(1, '#3b2106');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  [66, 92, 134, 178, 214, 238].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx % 2 === 0 ? '#fef08a' : 'rgba(254, 240, 138, 0.55)';
    ctx.lineWidth = idx === 0 ? 3.5 : 2;
    ctx.stroke();
  });

  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#fef9c3';
  for (let i = 0; i < 12; i += 1) {
    ctx.save();
    ctx.rotate((i / 12) * Math.PI * 2);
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
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fillStyle = '#facc15';
  ctx.fill();

  ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 98, Math.sin(a) * 98);
    ctx.lineTo(Math.cos(a) * 126, Math.sin(a) * 126);
    ctx.stroke();
  }

  ctx.strokeStyle = '#fef08a';
  ctx.fillStyle = '#fde047';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 8; i += 1) {
    ctx.save();
    ctx.rotate((i / 8) * Math.PI * 2);
    ctx.translate(0, -156);
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.quadraticCurveTo(-2, -10, 18, 0);
    ctx.quadraticCurveTo(2, 6, -18, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(24, -7);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createStoneTerraceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.52);
  grad.addColorStop(0, '#1c2a3a');
  grad.addColorStop(0.55, '#131d2c');
  grad.addColorStop(1, '#0b121e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle Dong Son sun-ray & compass motif on central dark basalt plaza
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(217, 173, 74, 0.22)';
  for (let i = 0; i < 12; i += 1) {
    ctx.save();
    ctx.rotate((i / 12) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.lineTo(6, -74);
    ctx.lineTo(0, -112);
    ctx.lineTo(-6, -74);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Fine compass tick graduations around inner & mid brass rings
  ctx.strokeStyle = 'rgba(217, 173, 74, 0.2)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    const inner = i % 4 === 0 ? 228 : 236;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * 252, Math.sin(a) * 252);
    ctx.stroke();
  }

  // Minimalist Lac bird silhouettes along outer stone band
  ctx.fillStyle = 'rgba(217, 173, 74, 0.14)';
  for (let i = 0; i < 8; i += 1) {
    ctx.save();
    ctx.rotate((i / 8) * Math.PI * 2 + Math.PI / 8);
    ctx.translate(0, -395);
    ctx.beginPath();
    ctx.moveTo(-22, 2);
    ctx.quadraticCurveTo(-2, -12, 22, 0);
    ctx.quadraticCurveTo(2, 7, -22, 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Subtle architectural stone paving rings + brushed-brass inlay circles
  [115, 225, 345, 455].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx % 2 === 0 ? 'rgba(217, 173, 74, 0.34)' : 'rgba(16, 185, 129, 0.16)';
    ctx.lineWidth = idx % 2 === 0 ? 3 : 1.5;
    ctx.stroke();
  });

  // Radial paving stone joints
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 115, cy + Math.sin(a) * 115);
    ctx.lineTo(cx + Math.cos(a) * 465, cy + Math.sin(a) * 465);
    ctx.stroke();
  }

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createLicenseCardTexture(
  tierName: string,
  subtitle: string,
  badge: string,
  accentHex: string,
  isTop: boolean,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 384;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, isTop ? '#241b0a' : '#0b1e1b');
  bg.addColorStop(1, '#071018');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = accentHex;
  ctx.fillRect(28, 34, w - 56, 46);
  ctx.fillStyle = '#071018';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KHÔNG ĐỘC QUYỀN', w / 2, 57);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 54px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(tierName, w / 2, 178);

  ctx.fillStyle = accentHex;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, w / 2, 258);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 316);
  ctx.lineTo(w - 42, 316);
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(badge, w / 2, 372);

  ctx.fillStyle = accentHex;
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('XONE.VN · SÀN NHẠC', w / 2, 456);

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

  for (let r = 82; r < 248; r += 4) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 16 === 0 ? 'rgba(226, 232, 240, 0.2)' : 'rgba(51, 65, 85, 0.36)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, 76, 0, Math.PI * 2);
  ctx.fillStyle = '#059669';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 60, 0, Math.PI * 2);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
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

  for (let i = 0; i < 12; i += 1) {
    const x = 22 + i * 40;
    ctx.fillStyle = '#152236';
    ctx.fillRect(x, 18, 30, 220);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(x + 15, 42, 7, 0, Math.PI * 2);
    ctx.arc(x + 15, 68, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < 4 ? '#10b981' : i < 8 ? '#2dd4bf' : '#facc15';
    ctx.fillRect(x + 11, 90, 8, 28);
    ctx.fillStyle = '#070d16';
    ctx.fillRect(x + 13, 130, 4, 88);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 6, 148 + ((i * 19) % 52), 18, 10);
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
    ctx.fillStyle = x % 32 === 0 ? '#784829' : '#5e371d';
    ctx.fillRect(x + 2, 0, 12, 256);
    ctx.fillStyle = 'rgba(255, 226, 184, 0.1)';
    ctx.fillRect(x + 3, 0, 2, 256);
  }
  return finalizeColorTexture(canvas, maxAnisotropy, 2, 1);
}

function createContactShadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
  g.addColorStop(0, 'rgba(2, 6, 14, 0.65)');
  g.addColorStop(0.6, 'rgba(2, 6, 14, 0.22)');
  g.addColorStop(1, 'rgba(2, 6, 14, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return finalizeColorTexture(canvas, maxAnisotropy);
}

/**
 * Builds a multi-segment articulated bamboo stalk whose upper joints bend more in wind.
 */
function buildSwayingBambooStalk(
  windSystem: FoliageWindSystem,
  x: number,
  z: number,
  heightScale: number,
  stalkMat: THREE.Material,
  leafMat: THREE.Material,
): THREE.Group {
  const root = new THREE.Group();
  root.position.set(x, 0.14, z);

  const segments: THREE.Object3D[] = [];
  let parent: THREE.Object3D = root;
  const segCount = 4;
  const segLen = 0.68 * heightScale;

  for (let s = 0; s < segCount; s += 1) {
    const joint = new THREE.Group();
    joint.position.y = s === 0 ? 0 : segLen;

    const rTop = (0.044 - s * 0.007) * heightScale;
    const rBot = (0.052 - s * 0.007) * heightScale;
    const culm = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segLen, 7), stalkMat);
    culm.position.y = segLen * 0.5;
    culm.castShadow = true;
    joint.add(culm);

    // Bamboo node ring
    const node = new THREE.Mesh(
      new THREE.TorusGeometry(rTop * 1.15, 0.01, 5, 10),
      stalkMat,
    );
    node.rotation.x = Math.PI / 2;
    node.position.y = segLen;
    joint.add(node);

    // Delicate foliage sprays on upper 2 segments
    if (s >= 2) {
      for (let f = 0; f < 3; f += 1) {
        const a = f * 2.1 + s;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.52, 5), leafMat);
        leaf.scale.set(0.35, 1, 0.9);
        leaf.position.set(Math.cos(a) * 0.24, segLen * 0.72, Math.sin(a) * 0.24);
        leaf.rotation.z = Math.cos(a) * 0.85;
        leaf.rotation.x = Math.sin(a) * 0.85;
        joint.add(leaf);
      }
    }

    parent.add(joint);
    segments.push(joint);
    parent = joint;
  }

  windSystem.registerMultiSegmentStalk(segments, 0.055, 1.45 + (heightScale % 0.4));
  return root;
}

/**
 * Builds an articulated ornamental flowering tree (Mai vàng / Hoa đào / Coffee tree)
 * with curved trunk and wind-registered canopy clusters.
 */
function buildOrnamentalTree(
  windSystem: FoliageWindSystem,
  x: number,
  z: number,
  blossomColorHex: number,
  scale = 1,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0.14, z);
  group.scale.setScalar(scale);

  const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.88 });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: blossomColorHex,
    emissive: blossomColorHex,
    emissiveIntensity: blossomColorHex === 0xfacc15 ? 0.35 : 0.18,
    roughness: 0.52,
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, 1.35, 8), barkMat);
  trunk.position.y = 0.67;
  trunk.rotation.z = 0.08;
  trunk.castShadow = true;
  group.add(trunk);

  const crownPivot = new THREE.Group();
  crownPivot.position.set(0.06, 1.32, 0);
  [
    [0, 0.35, 0, 0.64],
    [-0.44, 0.15, 0.28, 0.48],
    [0.46, 0.22, -0.22, 0.5],
    [0.12, 0.42, 0.42, 0.44],
    [-0.25, 0.26, -0.38, 0.44],
  ].forEach(([cx, cy, cz, cr]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(cr, 1), canopyMat);
    puff.scale.set(1.1, 0.72, 1.05);
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    crownPivot.add(puff);
  });

  group.add(crownPivot);
  windSystem.registerSwayNode(crownPivot, 0.075, 1.55);
  return group;
}

/**
 * Builds a swaying flower bed cluster (Tulip gold / Hydrangea / Monstera).
 */
function buildFlowerCluster(
  windSystem: FoliageWindSystem,
  x: number,
  z: number,
  flowerHex: number,
  count = 5,
): THREE.Group {
  const cluster = new THREE.Group();
  cluster.position.set(x, 0.16, z);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.68 });
  const petalMat = new THREE.MeshStandardMaterial({
    color: flowerHex,
    emissive: flowerHex,
    emissiveIntensity: 0.28,
    roughness: 0.4,
  });

  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    const r = 0.12 + (i % 2) * 0.14;
    const stemGroup = new THREE.Group();
    stemGroup.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.34, 5), leafMat);
    stem.position.y = 0.17;
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), petalMat);
    bloom.position.y = 0.36;
    stemGroup.add(stem, bloom);

    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.015, 0.08), leafMat);
    leaf.position.set(0.08, 0.1, 0);
    leaf.rotation.z = 0.45;
    stemGroup.add(leaf);

    cluster.add(stemGroup);
  }

  windSystem.registerSwayNode(cluster, 0.095, 2.05);
  return cluster;
}

/**
 * Builds a hanging silk lantern whose cord & globe pendulum-sway with windStrength.
 */
function buildHangingLantern(
  windSystem: FoliageWindSystem,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  brassMat: THREE.Material,
): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), brassMat);
  cord.position.y = -0.21;
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat);
  globe.scale.set(0.92, 1.18, 0.92);
  globe.position.y = -0.52;
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.05, 8), brassMat);
  capTop.position.y = -0.36;
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 6), brassMat);
  tassel.rotation.x = Math.PI;
  tassel.position.y = -0.76;

  pivot.add(cord, globe, capTop, tassel);
  windSystem.registerSwayNode(pivot, 0.12, 1.85, true);
  return pivot;
}

/**
 * Builds a sculptural Golden Lotus Pedestal used in Hub Variant 3 and AI Market.
 */
function buildLotusPedestal(radius: number, height: number, petalHex: number): THREE.Group {
  const group = new THREE.Group();
  const petalMat = new THREE.MeshStandardMaterial({
    color: petalHex,
    emissive: petalHex,
    emissiveIntensity: 0.32,
    metalness: 0.55,
    roughness: 0.25,
  });

  const petalGeo = new THREE.SphereGeometry(radius * 0.42, 10, 8);
  petalGeo.scale(0.55, 1.25, 0.25);

  for (let ring = 0; ring < 2; ring += 1) {
    const count = ring === 0 ? 10 : 8;
    const r = radius * (ring === 0 ? 0.85 : 0.58);
    const tilt = ring === 0 ? 0.72 : 0.42;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + ring * 0.2;
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.position.set(Math.cos(a) * r, height * 0.42, Math.sin(a) * r);
      petal.rotation.y = -a + Math.PI / 2;
      petal.rotation.x = tilt;
      group.add(petal);
    }
  }

  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.55, radius * 0.65, height * 0.48, 16),
    new THREE.MeshStandardMaterial({ color: 0x162234, metalness: 0.65, roughness: 0.28 }),
  );
  core.position.y = height * 0.24;
  group.add(core);
  return group;
}

/**
 * Builds the Sculpted Architectural Heritage Archipelago on animated water.
 * Zero crude primitives — every landmark has multi-part architectural proportions,
 * swappable live variants, wind-driven foliage, and clean placeholderSlot hooks.
 */
export function buildProceduralDiorama(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  windSystem: FoliageWindSystem,
): ProceduralDioramaHandles {
  const islandGroup = new THREE.Group();
  const hitTargets: THREE.Mesh[] = [];
  const textures: THREE.Texture[] = [];
  const placeholderSlots: Partial<Record<string, THREE.Object3D>> = {};
  const slotMountMap: Record<string, SlotMountTarget> = {};

  const terraceTex = createStoneTerraceTexture(maxAnisotropy);
  const woodTex = createWoodSlatsTexture(maxAnisotropy);
  const vinylTex = createVinylTexture(maxAnisotropy);
  const consoleTex = createConsoleTexture(maxAnisotropy);
  const drumTex = createDongSonDrumFaceTexture(maxAnisotropy);
  const shadowTex = createContactShadowTexture(maxAnisotropy);
  textures.push(terraceTex, woodTex, vinylTex, consoleTex, drumTex, shadowTex);

  const brushedBrassMat = new THREE.MeshStandardMaterial({
    color: 0xd9ad4a,
    emissive: 0x713f12,
    emissiveIntensity: 0.22,
    metalness: 0.9,
    roughness: 0.22,
  });
  const darkBasaltMat = new THREE.MeshStandardMaterial({
    color: 0x141d2b,
    roughness: 0.68,
    metalness: 0.22,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.62,
    metalness: 0.08,
  });
  const emeraldGlowMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 1.05,
    roughness: 0.2,
    metalness: 0.55,
  });
  const bambooStalkMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.52 });
  const bambooLeafMat = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.58 });

  const zonePositions: Record<ZoneId, THREE.Vector3> = {
    hub: new THREE.Vector3(0, 0, 0),
    b2b_spaces: new THREE.Vector3(-5.6, 0, -4.4),
    audio_studio: new THREE.Vector3(5.6, 0, -4.4),
    ai_market: new THREE.Vector3(-5.6, 0, 4.4),
    ben_trong_dong: new THREE.Vector3(5.6, 0, 4.4),
  };

  const zoneAnchors: Record<ZoneId, THREE.Vector3> = {
    hub: new THREE.Vector3(0, 4.7, 0),
    b2b_spaces: new THREE.Vector3(-5.6, 3.9, -4.4),
    audio_studio: new THREE.Vector3(5.6, 3.6, -4.4),
    ai_market: new THREE.Vector3(-5.6, 4.1, 4.4),
    ben_trong_dong: new THREE.Vector3(5.6, 4.0, 4.4),
  };

  // =========================================================================
  // 1. MULTI-TIER SCULPTED ARCHITECTURAL HERITAGE ISLAND BASE
  // =========================================================================
  // Submerged shoreline rock shelf rising smoothly out of the reflective bay
  const shorelineShelf = new THREE.Mesh(
    new THREE.CylinderGeometry(11.6, 13.4, 0.7, 32),
    new THREE.MeshStandardMaterial({ color: 0x0f1824, roughness: 0.88, metalness: 0.12 }),
  );
  shorelineShelf.position.y = -0.34;
  shorelineShelf.receiveShadow = true;
  islandGroup.add(shorelineShelf);

  // Main carved basalt stone plaza terrace
  const mainTerrace = new THREE.Mesh(
    new THREE.CylinderGeometry(10.85, 11.45, 0.34, 32),
    new THREE.MeshStandardMaterial({ map: terraceTex, roughness: 0.56, metalness: 0.28 }),
  );
  mainTerrace.position.y = 0.01;
  mainTerrace.receiveShadow = true;
  islandGroup.add(mainTerrace);

  // Fine brushed-brass architectural perimeter trim ring (replaces thick neon pipe)
  const brassPerimeter = new THREE.Mesh(
    new THREE.TorusGeometry(10.92, 0.055, 12, 72),
    brushedBrassMat,
  );
  brassPerimeter.rotation.x = Math.PI / 2;
  brassPerimeter.position.y = 0.18;
  islandGroup.add(brassPerimeter);

  // Soft landscaped grassy/mossy mounds around perimeter flanks
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x164e3b, roughness: 0.9, metalness: 0.04 });
  [
    [-8.6, 0.02, -5.2, 2.7, 0.42, 2.2],
    [-8.5, 0.02, 2.4, 2.3, 0.36, 2.0],
    [8.7, 0.02, 2.2, 2.5, 0.42, 2.3],
    [8.4, 0.02, -5.6, 2.2, 0.35, 1.9],
    [1.2, 0.02, -9.2, 2.9, 0.36, 1.7],
  ].forEach(([mx, my, mz, sx, sy, sz]) => {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mossMat);
    mound.scale.set(sx, sy, sz);
    mound.position.set(mx, my, mz);
    mound.receiveShadow = true;
    islandGroup.add(mound);
  });

  // Illuminated recessed stone walkways linking Center Hub to the 4 plazas
  const walkwayStoneMat = new THREE.MeshStandardMaterial({
    color: 0x1c2838,
    roughness: 0.48,
    metalness: 0.32,
  });
  (['b2b_spaces', 'audio_studio', 'ai_market', 'ben_trong_dong'] as ZoneId[]).forEach((zid) => {
    const pos = zonePositions[zid];
    const len = pos.length() - 2.3;
    const walkway = new THREE.Group();
    walkway.position.set(pos.x * 0.5, 0.19, pos.z * 0.5);
    walkway.lookAt(pos.x, 0.19, pos.z);

    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, len), walkwayStoneMat);
    slab.receiveShadow = true;
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, len), brushedBrassMat);
    railL.position.x = -0.58;
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, len), brushedBrassMat);
    railR.position.x = 0.58;
    const centerInlay = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.048, len), emeraldGlowMat);
    walkway.add(slab, railL, railR, centerInlay);
    islandGroup.add(walkway);
  });

  // Wooden Boat Pier (Bến Thuyền) extending into the Lotus Cove on South-East shore
  const pierGroup = new THREE.Group();
  pierGroup.position.set(6.4, 0.04, 8.2);
  pierGroup.rotation.y = -0.52;
  for (let p = 0; p < 10; p += 1) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.24), timberMat);
    plank.position.set(0, 0.12, -1.1 + p * 0.29);
    plank.castShadow = true;
    plank.receiveShadow = true;
    pierGroup.add(plank);
  }
  [
    [-0.68, -0.95],
    [0.68, -0.95],
    [-0.68, 0.45],
    [0.68, 0.45],
    [-0.68, 1.55],
    [0.68, 1.55],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.95, 8), timberMat);
    post.position.set(px, 0.02, pz);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), brushedBrassMat);
    cap.position.set(px, 0.52, pz);
    pierGroup.add(post, cap);
  });
  islandGroup.add(pierGroup);
  placeholderSlots.heritage_pier = pierGroup;

  // Floating lotus pads & blooming lotus flowers in the Heritage Cove
  const lotusPadMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.55 });
  const lotusBloomMat = new THREE.MeshStandardMaterial({
    color: 0xf9a8d4,
    emissive: 0xec4899,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });
  [
    [4.4, 8.3, 0.38, true],
    [5.1, 9.1, 0.32, false],
    [7.8, 7.6, 0.42, true],
    [8.6, 8.4, 0.34, false],
    [3.8, 9.3, 0.35, true],
  ].forEach(([lx, lz, rad, hasFlower]) => {
    const padGroup = new THREE.Group();
    padGroup.position.set(lx as number, -0.17, lz as number);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(rad as number, rad as number, 0.025, 16, 1, false, 0, Math.PI * 1.84),
      lotusPadMat,
    );
    padGroup.add(pad);
    if (hasFlower) {
      const flower = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), lotusBloomMat);
      flower.scale.set(1.1, 0.72, 1.1);
      flower.position.y = 0.09;
      padGroup.add(flower);
    }
    islandGroup.add(padGroup);
    windSystem.registerSwayNode(padGroup, 0.04, 1.2);
  });

  // =========================================================================
  // 2. ZONE SELECTION RINGS & INVISIBLE LAYER-1 RAYCAST TARGETS
  // =========================================================================
  const zoneRings = {} as Record<ZoneId, THREE.Mesh>;
  const zoneHitRadii: Record<ZoneId, number> = {
    hub: 2.6,
    b2b_spaces: 3.1,
    audio_studio: 3.0,
    ai_market: 2.75,
    ben_trong_dong: 3.3,
  };

  (Object.keys(zonePositions) as ZoneId[]).forEach((zid) => {
    const pos = zonePositions[zid];
    const radius = zoneHitRadii[zid];
    const isHeritage = zid === 'ben_trong_dong';

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 2.2, radius * 2.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.48,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(pos.x, 0.19, pos.z);
    islandGroup.add(shadowPlane);

    const ringMat = new THREE.MeshStandardMaterial({
      color: isHeritage ? 0xfacc15 : 0x10b981,
      emissive: isHeritage ? 0xca8a04 : 0x10b981,
      emissiveIntensity: zid === 'hub' ? 1.1 : 0.3,
      roughness: 0.22,
      metalness: 0.8,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.042, 10, 56), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(pos.x, 0.2, pos.z);
    islandGroup.add(ring);
    zoneRings[zid] = ring;

    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 4.2, 12),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitMesh.position.set(pos.x, 2.2, pos.z);
    hitMesh.userData.zoneId = zid;
    hitMesh.layers.set(1);
    islandGroup.add(hitMesh);
    hitTargets.push(hitMesh);
  });

  // =========================================================================
  // 3. CENTER HUB ('hub') — 3 Swappable Architectural Variants
  // =========================================================================
  const hubGroup = new THREE.Group();
  hubGroup.position.copy(zonePositions.hub);

  const hubPodium = new THREE.Group();
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.6, 0.26, 16), darkBasaltMat);
  tier1.position.y = 0.28;
  tier1.receiveShadow = true;
  tier1.castShadow = true;
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.22, 16), darkBasaltMat);
  tier2.position.y = 0.52;
  tier2.receiveShadow = true;
  const brassInlay = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.032, 10, 48), brushedBrassMat);
  brassInlay.rotation.x = Math.PI / 2;
  brassInlay.position.y = 0.63;
  hubPodium.add(tier1, tier2, brassInlay);
  hubGroup.add(hubPodium);
  placeholderSlots.hub_podium = hubPodium;

  // Shared audio-reactive holographic wave rings around hub
  const hubWaveRings: THREE.Mesh[] = [];
  [1.45, 1.95, 2.45].forEach((r, idx) => {
    const waveRing = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.025, 10, 56),
      new THREE.MeshStandardMaterial({
        color: idx === 1 ? 0xfacc15 : 0x10b981,
        emissive: idx === 1 ? 0xca8a04 : 0x10b981,
        emissiveIntensity: 0.95,
        transparent: true,
        opacity: 0.75 - idx * 0.14,
      }),
    );
    waveRing.rotation.x = Math.PI / 2;
    waveRing.position.y = 0.76 + idx * 0.13;
    hubGroup.add(waveRing);
    hubWaveRings.push(waveRing);
  });

  // Hub Variant A: X-Gate Arch & Vinyl Turntable
  const hubVarXGate = new THREE.Group();
  const hubXGateProcedural = new THREE.Group();
  const archLeft = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.3, 0.24), darkBasaltMat);
  archLeft.position.set(-0.72, 2.05, -0.58);
  archLeft.rotation.z = -0.34;
  archLeft.castShadow = true;
  const archRight = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.3, 0.24), emeraldGlowMat);
  archRight.position.set(0.72, 2.05, -0.52);
  archRight.rotation.z = 0.34;
  archRight.castShadow = true;
  const archHalo = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.04, 12, 48), brushedBrassMat);
  archHalo.position.set(0, 2.25, -0.55);
  hubXGateProcedural.add(archLeft, archRight, archHalo);
  hubVarXGate.add(hubXGateProcedural);

  const hubVinylProcedural = new THREE.Group();
  const hubVinylDisc = new THREE.Group();
  hubVinylDisc.position.set(0, 0.88, 0.42);
  const deckPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.3, 0.14, 36), darkBasaltMat);
  deckPlinth.position.y = -0.1;
  const vinylMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.08, 1.08, 0.045, 40),
    new THREE.MeshStandardMaterial({ map: vinylTex, roughness: 0.2, metalness: 0.55 }),
  );
  vinylMesh.castShadow = true;
  hubVinylDisc.add(vinylMesh);
  hubVinylProcedural.add(deckPlinth, hubVinylDisc);

  // Brass tonearm
  const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.3, 12), brushedBrassMat);
  armBase.position.set(1.12, 0.82, 0.85);
  const armRod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 8), brushedBrassMat);
  armRod.rotation.z = Math.PI / 2.2;
  armRod.rotation.y = 0.52;
  armRod.position.set(0.78, 0.98, 0.58);
  hubVinylProcedural.add(armBase, armRod);
  hubVarXGate.add(hubVinylProcedural);
  hubGroup.add(hubVarXGate);
  placeholderSlots.hub_x_gate = hubXGateProcedural;
  placeholderSlots.hub_vinyl_turntable = hubVinylProcedural;

  slotMountMap.hub_podium = {
    container: hubGroup,
    placeholder: hubPodium,
    localPosition: [0, 0, 0],
    localRotationY: 0,
  };
  slotMountMap.hub_x_gate = {
    container: hubVarXGate,
    placeholder: hubXGateProcedural,
    localPosition: [0, 0.48, -1.55],
    localRotationY: 0,
  };
  slotMountMap.hub_neon_sign = {
    container: hubVarXGate,
    localPosition: [-3.35, 0.18, -0.35],
    localRotationY: 0.36,
  };
  slotMountMap.hub_vinyl_turntable = {
    container: hubVarXGate,
    placeholder: hubVinylProcedural,
    localPosition: [0, 0.62, 0.92],
    localRotationY: 0.15,
  };

  // Hub Variant B: XONE Music Illuminated Spire & Hovering Drones
  const hubVarDrone = new THREE.Group();
  hubVarDrone.visible = false;
  const hubDroneNeonProcedural = new THREE.Group();
  const neonTotem = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 2.4, 8), darkBasaltMat);
  neonTotem.position.y = 1.82;
  const neonRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 12, 40), emeraldGlowMat);
  neonRing1.position.y = 2.45;
  const neonRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.04, 12, 40), brushedBrassMat);
  neonRing2.position.y = 2.45;
  neonRing2.rotation.y = Math.PI / 2;
  hubDroneNeonProcedural.add(neonTotem, neonRing1, neonRing2);
  hubVarDrone.add(hubDroneNeonProcedural);

  const hubDronesProcedural = new THREE.Group();
  const hubDrones: THREE.Group[] = [];
  for (let d = 0; d < 2; d += 1) {
    const drone = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), brushedBrassMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 8, 28), emeraldGlowMat);
    ring.rotation.x = Math.PI / 2;
    drone.add(core, ring);
    for (let r = 0; r < 4; r += 1) {
      const a = (r / 4) * Math.PI * 2 + Math.PI / 4;
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 10), brushedBrassMat);
      rotor.position.set(Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.42);
      drone.add(rotor);
    }
    drone.position.set(d === 0 ? 1.8 : -1.8, 3.15, 0.6);
    hubDronesProcedural.add(drone);
    hubDrones.push(drone);
  }
  hubVarDrone.add(hubDronesProcedural);
  hubGroup.add(hubVarDrone);
  placeholderSlots.hub_music_neon = hubDroneNeonProcedural;
  placeholderSlots.hub_logo_drone = hubDronesProcedural;

  slotMountMap.hub_music_neon = {
    container: hubVarDrone,
    placeholder: hubDroneNeonProcedural,
    localPosition: [0, 0.64, -0.2],
    localRotationY: 0,
  };
  slotMountMap.hub_logo_drone = {
    container: hubVarDrone,
    placeholder: hubDronesProcedural,
    localPosition: [1.65, 2.9, 0.95],
    localRotationY: 0.4,
  };

  // Hub Variant C: Golden Lotus Pedestal & Ceremonial Sun Drum
  const hubVarLotus = new THREE.Group();
  hubVarLotus.visible = false;
  const hubLotusProcedural = new THREE.Group();
  const hubLotusBase = buildLotusPedestal(1.55, 0.95, 0xf59e0b);
  hubLotusBase.position.y = 0.64;
  const hubLotusCrown = new THREE.Group();
  hubLotusCrown.position.y = 1.9;
  const miniDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.72, 0.85, 32),
    new THREE.MeshStandardMaterial({ color: 0xb47b2b, metalness: 0.88, roughness: 0.24 }),
  );
  const miniFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.96, 0.96, 0.04, 36),
    new THREE.MeshStandardMaterial({ map: drumTex, metalness: 0.84, roughness: 0.22 }),
  );
  miniFace.position.y = 0.43;
  hubLotusCrown.add(miniDrum, miniFace);
  hubLotusProcedural.add(hubLotusBase, hubLotusCrown);
  hubVarLotus.add(hubLotusProcedural);
  hubGroup.add(hubVarLotus);
  placeholderSlots.hub_lotus_pedestal = hubLotusProcedural;

  slotMountMap.hub_lotus_pedestal = {
    container: hubVarLotus,
    placeholder: hubLotusProcedural,
    localPosition: [0, 0.62, 0],
    localRotationY: 0,
  };

  islandGroup.add(hubGroup);

  // =========================================================================
  // 4. NORTH-WEST B2B SHOWCASE ('b2b_spaces') — Open Front + 4 Live Variants
  //    Rotated so open archway faces South-West / outward-front for clean camera view!
  // =========================================================================
  const b2bGroup = new THREE.Group();
  b2bGroup.position.copy(zonePositions.b2b_spaces);
  b2bGroup.rotation.y = Math.PI * 0.24;

  const b2bDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(2.75, 2.9, 0.22, 24),
    timberMat,
  );
  b2bDeck.position.y = 0.22;
  b2bDeck.receiveShadow = true;
  b2bGroup.add(b2bDeck);

  // Sculpted Art-Deco Curved Timber & Brass Archway (replaces ugly boxy grey hut!)
  const b2bArch = new THREE.Group();
  const archSpan = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.13, 12, 36, Math.PI),
    timberMat,
  );
  archSpan.position.set(0, 0.34, -0.75);
  archSpan.castShadow = true;
  const archBrassTrim = new THREE.Mesh(
    new THREE.TorusGeometry(2.02, 0.036, 10, 36, Math.PI),
    brushedBrassMat,
  );
  archBrassTrim.position.set(0, 0.34, -0.75);

  const b2bCanopyStripMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });
  const archLightArc = new THREE.Mesh(
    new THREE.TorusGeometry(1.94, 0.025, 8, 36, Math.PI),
    b2bCanopyStripMat,
  );
  archLightArc.position.set(0, 0.34, -0.72);

  // Delicate curved acoustic timber ribs behind the arch (open airy silhouette)
  for (let i = -3; i <= 3; i += 1) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.95 - Math.abs(i) * 0.18, 0.08), timberMat);
    slat.position.set(i * 0.48, 1.2 - Math.abs(i) * 0.08, -1.45);
    slat.castShadow = true;
    b2bArch.add(slat);
  }
  b2bArch.add(archSpan, archBrassTrim, archLightArc);
  b2bGroup.add(b2bArch);
  placeholderSlots.b2b_arch = b2bArch;

  const b2bLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });

  // B2B Variant 1: Cafe Acoustic Set + Swaying Pendant Lanterns
  const b2bCafe = new THREE.Group();
  const b2bCafeProcedural = new THREE.Group();
  const cafeTable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.06, 24),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25, metalness: 0.15 }),
  );
  cafeTable.position.set(0, 0.96, 0.25);
  cafeTable.castShadow = true;
  const cafePedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.24, 0.68, 12), brushedBrassMat);
  cafePedestal.position.set(0, 0.6, 0.25);
  const tableLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.24, 14), b2bLanternMat);
  tableLamp.position.set(0, 1.11, 0.25);
  b2bCafeProcedural.add(cafeTable, cafePedestal, tableLamp);

  // 2 curved velvet lounge chairs
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0x0f5143, roughness: 0.72 });
  [-1.15, 1.15].forEach((cx) => {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.14, 16), velvetMat);
    seat.position.set(cx, 0.66, 0.3);
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.42, 16, 1, true, cx < 0 ? Math.PI * 0.6 : -Math.PI * 0.4, Math.PI * 0.8),
      velvetMat,
    );
    back.position.set(cx, 0.92, 0.3);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.16, 0.36, 10), brushedBrassMat);
    leg.position.set(cx, 0.46, 0.3);
    b2bCafeProcedural.add(seat, back, leg);
  });
  b2bCafe.add(b2bCafeProcedural);

  // 2 swaying pendant lanterns hung from archway
  b2bCafe.add(
    buildHangingLantern(windSystem, -0.85, 2.15, -0.45, b2bLanternMat, brushedBrassMat),
    buildHangingLantern(windSystem, 0.85, 2.15, -0.45, b2bLanternMat, brushedBrassMat),
  );
  b2bGroup.add(b2bCafe);
  placeholderSlots.b2b_cafe_set = b2bCafeProcedural;

  slotMountMap.b2b_arch = {
    container: b2bGroup,
    placeholder: b2bArch,
    localPosition: [0, 0.28, -0.6],
    localRotationY: 0,
  };
  slotMountMap.b2b_cafe_set = {
    container: b2bCafe,
    placeholder: b2bCafeProcedural,
    localPosition: [0, 0.28, 0.25],
    localRotationY: 0,
  };

  // B2B Variant 2: Glossy Lacquer Concert Grand Piano Lounge
  const b2bPiano = new THREE.Group();
  b2bPiano.visible = false;
  const b2bPianoProcedural = new THREE.Group();
  const pianoLacquer = new THREE.MeshPhysicalMaterial({
    color: 0x0b0f17,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 1.0,
  });
  const pianoBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.34, 1.15), pianoLacquer);
  pianoBody.position.set(-0.1, 1.06, 0.1);
  pianoBody.castShadow = true;
  const pianoTail = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.34, 20), pianoLacquer);
  pianoTail.position.set(0.55, 1.06, -0.1);
  const pianoLid = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 1.12), pianoLacquer);
  pianoLid.position.set(0.18, 1.56, -0.02);
  pianoLid.rotation.z = 0.42;
  const lidStick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 6), brushedBrassMat);
  lidStick.position.set(0.68, 1.52, 0.32);
  const keybed = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 0.07, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }),
  );
  keybed.position.set(-0.15, 0.96, 0.72);
  [
    [-0.65, 0.55],
    [0.52, 0.55],
    [0.65, -0.42],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.038, 0.64, 8), pianoLacquer);
    leg.position.set(lx, 0.6, lz);
    b2bPianoProcedural.add(leg);
  });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.34), velvetMat);
  bench.position.set(-0.15, 0.72, 1.16);
  b2bPianoProcedural.add(pianoBody, pianoTail, pianoLid, lidStick, keybed, bench);
  b2bPiano.add(b2bPianoProcedural);
  b2bGroup.add(b2bPiano);
  placeholderSlots.b2b_grand_piano = b2bPianoProcedural;

  slotMountMap.b2b_grand_piano = {
    container: b2bPiano,
    placeholder: b2bPianoProcedural,
    localPosition: [0, 0.28, 0.15],
    localRotationY: 0.18,
  };

  // B2B Variant 3: Bar / DJ Club Lounge
  const b2bBar = new THREE.Group();
  b2bBar.visible = false;
  const barCounter = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.35, 0.92, 24, 1, false, -Math.PI * 0.4, Math.PI * 0.8),
    darkBasaltMat,
  );
  barCounter.position.set(0, 0.78, -0.15);
  const barRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.36, 0.045, 8, 28, Math.PI * 0.8),
    emeraldGlowMat,
  );
  barRim.rotation.x = Math.PI / 2;
  barRim.rotation.z = -Math.PI * 0.9;
  barRim.position.set(0, 1.24, -0.15);
  b2bBar.add(barCounter, barRim);
  [-0.9, 0, 0.9].forEach((sx) => {
    const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12), brushedBrassMat);
    stoolTop.position.set(sx, 0.96, 1.05);
    const stoolStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.14, 0.64, 8), darkBasaltMat);
    stoolStem.position.set(sx, 0.62, 1.05);
    b2bBar.add(stoolTop, stoolStem);
  });
  b2bGroup.add(b2bBar);

  // B2B Variant 4: Spa Zen Basin & Warm Silk Lanterns
  const b2bSpa = new THREE.Group();
  b2bSpa.visible = false;
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.85, 0.42, 20), darkBasaltMat);
  basin.position.set(0, 0.52, 0.2);
  const basinWater = new THREE.Mesh(
    new THREE.CircleGeometry(0.92, 20),
    new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x0d9488,
      emissiveIntensity: 0.65,
      roughness: 0.1,
    }),
  );
  basinWater.rotation.x = -Math.PI / 2;
  basinWater.position.set(0, 0.74, 0.2);
  const spaLotus = buildLotusPedestal(0.42, 0.24, 0xf9a8d4);
  spaLotus.position.set(0, 0.72, 0.2);
  b2bSpa.add(
    basin,
    basinWater,
    spaLotus,
    buildHangingLantern(windSystem, -1.0, 2.25, 0.15, b2bLanternMat, brushedBrassMat),
    buildHangingLantern(windSystem, 0, 2.45, -0.15, b2bLanternMat, brushedBrassMat),
    buildHangingLantern(windSystem, 1.0, 2.25, 0.15, b2bLanternMat, brushedBrassMat),
  );
  b2bGroup.add(b2bSpa);

  const b2bAccentLight = new THREE.PointLight(0xf59e0b, 3.4, 10, 1.5);
  b2bAccentLight.position.set(0, 2.35, 0.55);
  b2bGroup.add(b2bAccentLight);
  islandGroup.add(b2bGroup);

  // Surrounding swaying nature around B2B plaza (Coffee tree, Tulip gold, Hydrangea)
  const coffeeTree = buildOrnamentalTree(windSystem, -8.0, -5.2, 0x15803d, 1.08);
  const b2bTulips = buildFlowerCluster(windSystem, -6.9, -2.2, 0xfacc15, 6);
  const b2bHydrangeas = buildFlowerCluster(windSystem, -3.5, -5.7, 0x38bdf8, 5);
  islandGroup.add(coffeeTree, b2bTulips, b2bHydrangeas);
  placeholderSlots.b2b_coffee_tree = coffeeTree;

  slotMountMap.b2b_coffee_tree = {
    container: islandGroup,
    placeholder: coffeeTree,
    localPosition: [-8.0, 0.12, -5.2],
    localRotationY: 0.2,
  };
  slotMountMap.b2b_world_tree = {
    container: islandGroup,
    localPosition: [-8.4, 0.1, -3.1],
    localRotationY: 1.1,
  };
  slotMountMap.b2b_monstera = {
    container: islandGroup,
    localPosition: [-4.1, 0.18, -5.9],
    localRotationY: 0.4,
  };
  slotMountMap.b2b_hydrangea = {
    container: islandGroup,
    placeholder: b2bHydrangeas,
    localPosition: [-3.5, 0.16, -5.7],
    localRotationY: 0.9,
  };
  slotMountMap.b2b_tulip_gold = {
    container: islandGroup,
    placeholder: b2bTulips,
    localPosition: [-6.9, 0.16, -2.2],
    localRotationY: 0.3,
  };

  // =========================================================================
  // 5. NORTH-EAST AUDIO STUDIO STAGE ('audio_studio') — Open Front + Line Arrays
  // =========================================================================
  const studioGroup = new THREE.Group();
  studioGroup.position.copy(zonePositions.audio_studio);
  studioGroup.rotation.y = -Math.PI * 0.24;

  const studioStage = new THREE.Mesh(
    new THREE.CylinderGeometry(2.75, 2.95, 0.24, 24),
    darkBasaltMat,
  );
  studioStage.position.y = 0.22;
  studioStage.receiveShadow = true;
  studioGroup.add(studioStage);

  const studioTrimMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x10b981,
    emissiveIntensity: 0.8,
    roughness: 0.2,
  });
  const stageRim = new THREE.Mesh(new THREE.TorusGeometry(2.78, 0.04, 10, 48), studioTrimMat);
  stageRim.rotation.x = Math.PI / 2;
  stageRim.position.y = 0.34;
  studioGroup.add(stageRim);

  // Sculpted Curved DJ & Mixing Console Booth
  const consoleGroup = new THREE.Group();
  const deskChassis = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.38, 0.78, 16, 1, false, -Math.PI * 0.36, Math.PI * 0.72),
    darkBasaltMat,
  );
  deskChassis.position.set(0, 0.72, 0.3);
  deskChassis.rotation.y = Math.PI;
  deskChassis.castShadow = true;

  const consoleTop = new THREE.Mesh(
    new THREE.PlaneGeometry(2.55, 0.96),
    new THREE.MeshStandardMaterial({
      map: consoleTex,
      roughness: 0.28,
      metalness: 0.45,
      emissive: 0x065f46,
      emissiveIntensity: 0.45,
    }),
  );
  consoleTop.rotation.x = -Math.PI / 2 + 0.22;
  consoleTop.position.set(0, 1.14, 0.42);
  consoleGroup.add(deskChassis, consoleTop);
  studioGroup.add(consoleGroup);
  placeholderSlots.studio_dj_booth = consoleGroup;

  // Sculpted Chrome-Truss Concert Line-Array Speaker Towers (replaces blocky black boxes!)
  const speakerArrays = new THREE.Group();
  [-1.92, 1.92].forEach((sx) => {
    const tower = new THREE.Group();
    tower.position.set(sx, 0.34, -0.35);
    tower.rotation.y = sx < 0 ? 0.34 : -0.34;

    // Chrome dual truss struts
    [-0.14, 0.14].forEach((tx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 2.35, 8), brushedBrassMat);
      pole.position.set(tx, 1.18, -0.14);
      tower.add(pole);
    });

    // 3 curved J-array acoustic line-array modules stacked cleanly
    for (let m = 0; m < 3; m += 1) {
      const module = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.32, 0.42), darkBasaltMat);
      module.position.set(0, 1.05 + m * 0.38, 0.08 + m * 0.03);
      module.rotation.x = 0.08 * (1 - m);
      module.castShadow = true;

      const driverRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 18), brushedBrassMat);
      driverRing.position.set(-0.17, 1.05 + m * 0.38, 0.3 + m * 0.03);
      const tweeterGlow = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), studioTrimMat);
      tweeterGlow.position.set(0.17, 1.05 + m * 0.38, 0.3 + m * 0.03);

      tower.add(module, driverRing, tweeterGlow);
    }
    speakerArrays.add(tower);
  });
  studioGroup.add(speakerArrays);
  placeholderSlots.studio_concert_speakers = speakerArrays;

  // 12 Sculpted 3D EQ Spectrum Bars arranged in an elegant concave arc behind the desk
  const eqBars: THREE.Mesh[] = [];
  const eqBarMaterials: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 12; i += 1) {
    const frac = (i / 11) - 0.5;
    const arcAngle = frac * 1.15;
    const barMat = new THREE.MeshStandardMaterial({
      color: i < 3 ? 0x10b981 : i < 6 ? 0x2dd4bf : i < 9 ? 0x34d399 : 0xfacc15,
      emissive: i < 9 ? 0x10b981 : 0xca8a04,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.55,
    });
    const barGeo = new THREE.CylinderGeometry(0.075, 0.075, 1.0, 10);
    barGeo.translate(0, 0.5, 0);
    const bar = new THREE.Mesh(barGeo, barMat);
    bar.position.set(Math.sin(arcAngle) * 1.85, 0.42, -1.25 + (1 - Math.cos(arcAngle)) * 0.85);
    bar.scale.y = 0.45;
    studioGroup.add(bar);
    eqBars.push(bar);
    eqBarMaterials.push(barMat);
  }
  islandGroup.add(studioGroup);

  // =========================================================================
  // 6. SOUTH-WEST AI CREATOR & SÀN NHẠC ('ai_market')
  // =========================================================================
  const aiGroup = new THREE.Group();
  aiGroup.position.copy(zonePositions.ai_market);

  const aiLotus = buildLotusPedestal(1.8, 0.72, 0x10b981);
  aiLotus.position.y = 0.18;
  aiGroup.add(aiLotus);
  placeholderSlots.ai_lotus_base = aiLotus;

  const aiPrismCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.95, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.7,
      roughness: 0.1,
      metalness: 0.22,
      clearcoat: 1.0,
      transmission: isSoftwareGl ? 0 : 0.42,
      transparent: true,
      opacity: isSoftwareGl ? 0.88 : 0.96,
    }),
  );
  aiPrismCore.scale.set(0.84, 1.55, 0.84);
  aiPrismCore.position.y = 2.15;
  aiPrismCore.castShadow = true;
  aiGroup.add(aiPrismCore);
  placeholderSlots.ai_crystal = aiPrismCore;

  const aiOuterRings: THREE.Mesh[] = [];
  [1.42, 1.82].forEach((r, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.036, 12, 52), brushedBrassMat);
    ring.position.y = 2.15;
    ring.rotation.x = idx === 0 ? Math.PI / 3 : -Math.PI / 3.2;
    ring.rotation.y = idx * 0.9;
    aiGroup.add(ring);
    aiOuterRings.push(ring);
  });

  const aiLicenseCards: THREE.Mesh[] = [];
  const licenseTiers = [
    { tier: 'Creator', sub: '1 kênh cá nhân', badge: 'Master MP3 / WAV', hex: '#34d399', top: false },
    { tier: 'Cơ bản', sub: 'Thương mại rõ phạm vi', badge: 'Kèm chứng từ điện tử', hex: '#10b981', top: false },
    { tier: 'Mở rộng', sub: 'Đa nền tảng & dự án', badge: 'Cấp phép đa kênh', hex: '#2dd4bf', top: false },
    { tier: 'Ưu tiên', sub: 'Gỡ bài khỏi sàn', badge: 'Giữ nguyên HĐ cũ', hex: '#facc15', top: true },
  ];
  licenseTiers.forEach((tierSpec, i) => {
    const tex = createLicenseCardTexture(
      tierSpec.tier,
      tierSpec.sub,
      tierSpec.badge,
      tierSpec.hex,
      tierSpec.top,
      maxAnisotropy,
    );
    textures.push(tex);
    const rimMat = new THREE.MeshStandardMaterial({
      color: tierSpec.top ? 0xfacc15 : 0x10b981,
      emissive: tierSpec.top ? 0xca8a04 : 0x059669,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.72,
    });
    const faceMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0xffffff,
      emissiveMap: tex,
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.18,
    });
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 1.02, 0.036),
      [rimMat, rimMat, rimMat, rimMat, faceMat, faceMat],
    );
    const angle = (i / 4) * Math.PI * 2;
    card.position.set(Math.cos(angle) * 2.15, 1.8 + (i % 2) * 0.42, Math.sin(angle) * 2.15);
    card.lookAt(0, card.position.y, 0);
    aiGroup.add(card);
    aiLicenseCards.push(card);
  });
  islandGroup.add(aiGroup);

  // =========================================================================
  // 7. SOUTH-EAST HERITAGE SANCTUARY ('ben_trong_dong') — 3 Swappable Variants
  // =========================================================================
  const heritageGroup = new THREE.Group();
  heritageGroup.position.copy(zonePositions.ben_trong_dong);

  // Sculpted stone sanctuary terrace
  const stoneTerrace = new THREE.Mesh(
    new THREE.CylinderGeometry(2.95, 3.2, 0.24, 24),
    new THREE.MeshStandardMaterial({ color: 0x262421, roughness: 0.78, metalness: 0.14 }),
  );
  stoneTerrace.position.y = 0.2;
  stoneTerrace.receiveShadow = true;
  heritageGroup.add(stoneTerrace);

  // Welcoming Curved Bamboo Archway (Cổng Vòm Tre) at the plaza entrance
  const bambooArch = new THREE.Group();
  bambooArch.position.set(-2.25, 0.22, -1.75);
  bambooArch.rotation.y = -0.68;
  const archCurve = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.085, 8, 28, Math.PI),
    bambooStalkMat,
  );
  archCurve.position.y = 1.1;
  const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 8), bambooStalkMat);
  leftPost.position.set(-1.55, 0.6, 0);
  const rightPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 8), bambooStalkMat);
  rightPost.position.set(1.55, 0.6, 0);
  bambooArch.add(
    archCurve,
    leftPost,
    rightPost,
    buildHangingLantern(windSystem, 0, 2.55, 0, b2bLanternMat, brushedBrassMat),
  );
  heritageGroup.add(bambooArch);
  placeholderSlots.heritage_bamboo_arch = bambooArch;

  // Ceremonial Bronze Beacon (Đài Lửa Hiệu)
  const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.25, 10), darkBasaltMat);
  beaconBase.position.set(-2.35, 0.85, 1.65);
  const beaconBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 0.26, 12), brushedBrassMat);
  beaconBowl.position.set(-2.35, 1.56, 1.65);
  const heritageBeaconFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.56, 8),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf97316,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
  );
  heritageBeaconFlame.position.set(-2.35, 1.92, 1.65);
  heritageGroup.add(beaconBase, beaconBowl, heritageBeaconFlame);

  // Grand Dong Son Bronze Drum centerpiece (always visible in Variant 1 & 2, centered!)
  const drumGroup = new THREE.Group();
  drumGroup.position.set(-0.2, 0.48, 0.25);
  const drumPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.62, 0.22, 20), darkBasaltMat);
  drumPlinth.position.y = -0.08;
  const drumProfile = [
    new THREE.Vector2(0.86, 0.0),
    new THREE.Vector2(0.74, 0.28),
    new THREE.Vector2(0.62, 0.64),
    new THREE.Vector2(0.72, 1.0),
    new THREE.Vector2(1.06, 1.34),
    new THREE.Vector2(1.09, 1.46),
    new THREE.Vector2(1.01, 1.46),
  ];
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xb97f2c, metalness: 0.9, roughness: 0.24 });
  const drumBody = new THREE.Mesh(new THREE.LatheGeometry(drumProfile, 36), bronzeMat);
  drumBody.castShadow = true;
  drumGroup.add(drumPlinth, drumBody);

  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 8, 18), brushedBrassMat);
    handle.position.set(Math.cos(a) * 0.84, 1.06, Math.sin(a) * 0.84);
    handle.rotation.y = -a + Math.PI / 2;
    drumGroup.add(handle);
  }

  const dongSonDrumTop = new THREE.Group();
  dongSonDrumTop.position.y = 1.47;
  const drumFace = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 0.04, 40),
    new THREE.MeshStandardMaterial({
      map: drumTex,
      metalness: 0.84,
      roughness: 0.22,
      emissive: 0x713f12,
      emissiveIntensity: 0.4,
    }),
  );
  dongSonDrumTop.add(drumFace);
  drumGroup.add(dongSonDrumTop);
  heritageGroup.add(drumGroup);
  placeholderSlots.heritage_dong_son_drum = drumGroup;

  // Heritage Variant 1: Curved-Roof Lac Viet Stilt House (Nhà Sàn)
  const heritageVarStilt = new THREE.Group();
  const stiltHouse = new THREE.Group();
  stiltHouse.position.set(1.45, 0.28, -1.15);
  stiltHouse.rotation.y = -0.62;
  const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x452b18, roughness: 0.72 });
  [
    [-0.64, -0.44],
    [0.64, -0.44],
    [-0.64, 0.44],
    [0.64, 0.44],
  ].forEach(([sx, sz]) => {
    const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.78, 8), timberMat);
    stilt.position.set(sx, 0.39, sz);
    stilt.castShadow = true;
    stiltHouse.add(stilt);
  });
  const houseDeck = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 1.16), timberMat);
  houseDeck.position.y = 0.8;
  const houseWalls = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.72, 0.92), timberMat);
  houseWalls.position.y = 1.2;
  houseWalls.castShadow = true;
  const warmWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.32),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.55 }),
  );
  warmWindow.position.set(0, 1.22, 0.47);
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 0.84), darkRoofMat);
  roofL.position.set(0, 1.76, -0.28);
  roofL.rotation.x = 0.56;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 0.84), darkRoofMat);
  roofR.position.set(0, 1.76, 0.28);
  roofR.rotation.x = -0.56;
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.28, 10), brushedBrassMat);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = 2.0;
  stiltHouse.add(houseDeck, houseWalls, warmWindow, roofL, roofR, ridge);
  heritageVarStilt.add(stiltHouse);
  heritageGroup.add(heritageVarStilt);
  placeholderSlots.heritage_stilt_house = stiltHouse;

  // Heritage Variant 2: Lantern & Golden Dragon Festival Archway
  const heritageVarFestival = new THREE.Group();
  heritageVarFestival.visible = false;
  const redSilkMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.35,
    roughness: 0.35,
  });
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.3, 8), timberMat);
    post.position.set(Math.cos(a) * 2.35, 1.35, Math.sin(a) * 2.35);
    heritageVarFestival.add(
      post,
      buildHangingLantern(
        windSystem,
        Math.cos(a) * 2.15,
        2.38,
        Math.sin(a) * 2.15,
        i % 2 === 0 ? redSilkMat : b2bLanternMat,
        brushedBrassMat,
      ),
    );
  }
  // Sculpted Golden Dragon Crest arching gracefully above the festival terrace
  const dragonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.8, 1.2, -1.3),
    new THREE.Vector3(-0.6, 2.8, -1.6),
    new THREE.Vector3(0.8, 2.4, -1.2),
    new THREE.Vector3(1.9, 3.1, -0.3),
  ]);
  const dragonBody = new THREE.Mesh(
    new THREE.TubeGeometry(dragonCurve, 28, 0.14, 10, false),
    brushedBrassMat,
  );
  const dragonPearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 1.65,
    }),
  );
  dragonPearl.position.set(2.2, 3.25, -0.05);
  heritageVarFestival.add(dragonBody, dragonPearl);
  heritageGroup.add(heritageVarFestival);

  // Heritage Variant 3: Spring Blossom Garden (Mai Vàng & Hoa Đào)
  const heritageVarSpring = new THREE.Group();
  heritageVarSpring.visible = false;
  heritageVarSpring.add(
    buildOrnamentalTree(windSystem, 1.65, -1.35, 0xfacc15, 1.15),
    buildOrnamentalTree(windSystem, -1.55, 1.45, 0xf9a8d4, 1.05),
    buildFlowerCluster(windSystem, 1.45, 1.35, 0xfacc15, 7),
    buildFlowerCluster(windSystem, -1.8, -0.45, 0xfda4af, 6),
  );
  heritageGroup.add(heritageVarSpring);

  // Multi-segment swaying Bamboo Grove flanking the Heritage Sanctuary
  const bambooGrove = new THREE.Group();
  [
    [8.2, 3.2, 1.15],
    [8.6, 3.9, 1.32],
    [8.4, 4.7, 1.08],
    [7.9, 5.4, 1.25],
    [8.8, 5.1, 0.98],
    [7.5, 2.5, 1.05],
  ].forEach(([bx, bz, hs]) => {
    bambooGrove.add(buildSwayingBambooStalk(windSystem, bx, bz, hs, bambooStalkMat, bambooLeafMat));
  });
  islandGroup.add(bambooGrove);
  placeholderSlots.heritage_bamboo_grove = bambooGrove;

  // Permanent Golden Apricot Tree near heritage cove
  const maiVangTree = buildOrnamentalTree(windSystem, 3.7, 6.2, 0xfacc15, 0.92);
  islandGroup.add(maiVangTree);
  placeholderSlots.heritage_apricot_tree = maiVangTree;

  const heritageGlowLight = new THREE.PointLight(0xfacc15, 3.8, 12, 1.4);
  heritageGlowLight.position.set(-0.2, 3.2, 0.4);
  heritageGroup.add(heritageGlowLight);
  islandGroup.add(heritageGroup);

  // =========================================================================
  // 8. EXPANDED TROPICAL GARDEN EXTRAS (Visible in 'Vườn Chill Nhiệt Đới')
  // =========================================================================
  const tropicalGardenExtras = new THREE.Group();
  tropicalGardenExtras.visible = false;
  tropicalGardenExtras.add(
    buildOrnamentalTree(windSystem, -2.5, -8.5, 0x22c55e, 1.2),
    buildOrnamentalTree(windSystem, 2.8, -8.3, 0xfacc15, 1.0),
    buildOrnamentalTree(windSystem, -8.8, 1.2, 0x10b981, 1.12),
    buildFlowerCluster(windSystem, -2.6, 3.8, 0xf9a8d4, 7),
    buildFlowerCluster(windSystem, 2.7, -2.9, 0xfacc15, 6),
    buildFlowerCluster(windSystem, 0.2, 7.2, 0x38bdf8, 7),
  );
  [
    [-8.9, -2.6, 1.2],
    [-9.2, -1.9, 1.05],
    [9.0, -2.8, 1.18],
    [9.2, -2.0, 1.0],
  ].forEach(([bx, bz, hs]) => {
    tropicalGardenExtras.add(
      buildSwayingBambooStalk(windSystem, bx, bz, hs, bambooStalkMat, bambooLeafMat),
    );
  });
  islandGroup.add(tropicalGardenExtras);

  // Register remaining Studio, AI Market, Heritage & Bay mount targets into exact parent containers
  slotMountMap.studio_dj_booth = {
    container: studioGroup,
    placeholder: placeholderSlots.studio_dj_booth,
    localPosition: [0, 0.28, 0.45],
    localRotationY: 0,
  };
  slotMountMap.studio_concert_speakers = {
    container: studioGroup,
    placeholder: placeholderSlots.studio_concert_speakers,
    localPosition: [0, 0.28, -0.65],
    localRotationY: 0,
  };
  slotMountMap.ai_lotus_base = {
    container: aiGroup,
    placeholder: placeholderSlots.ai_lotus_base,
    localPosition: [0, 0.18, 0],
    localRotationY: 0.4,
  };
  slotMountMap.ai_crystal = {
    container: aiGroup,
    placeholder: placeholderSlots.ai_crystal,
    localPosition: [0, 0.86, 0],
    localRotationY: 0,
  };
  slotMountMap.heritage_bamboo_arch = {
    container: heritageGroup,
    placeholder: placeholderSlots.heritage_bamboo_arch,
    localPosition: [-2.15, 0.22, -1.75],
    localRotationY: -0.72,
  };
  slotMountMap.heritage_dong_son_drum = {
    container: heritageGroup,
    placeholder: placeholderSlots.heritage_dong_son_drum,
    localPosition: [-0.2, 0.48, 0.25],
    localRotationY: 0,
  };
  slotMountMap.heritage_stilt_house = {
    container: heritageVarStilt,
    placeholder: placeholderSlots.heritage_stilt_house,
    localPosition: [1.45, 0.28, -1.15],
    localRotationY: -0.62,
  };
  slotMountMap.heritage_pavilion = {
    container: heritageVarStilt,
    localPosition: [1.85, 0.24, 1.35],
    localRotationY: -1.1,
  };
  slotMountMap.heritage_pier = {
    container: islandGroup,
    placeholder: placeholderSlots.heritage_pier,
    localPosition: [6.4, -0.08, 8.2],
    localRotationY: -0.45,
  };
  slotMountMap.heritage_beacon = {
    container: heritageGroup,
    localPosition: [-2.1, 0.22, 2.25],
    localRotationY: 0.3,
  };
  slotMountMap.heritage_bamboo_grove = {
    container: islandGroup,
    placeholder: placeholderSlots.heritage_bamboo_grove,
    localPosition: [8.3, 0.12, 4.2],
    localRotationY: 0.15,
  };
  slotMountMap.heritage_apricot_tree = {
    container: islandGroup,
    placeholder: placeholderSlots.heritage_apricot_tree,
    localPosition: [3.7, 0.2, 6.2],
    localRotationY: 0.8,
  };
  slotMountMap.bay_boulder = {
    container: islandGroup,
    localPosition: [9.4, -0.2, 6.6],
    localRotationY: 0.5,
  };

  return {
    islandGroup,
    heritageGroup,
    hitTargets,
    zoneRings,
    zoneAnchors,
    placeholderSlots,
    slotMountMap,
    hubVariants: {
      x_gate_vinyl: hubVarXGate,
      xone_music_drone: hubVarDrone,
      lotus_drum: hubVarLotus,
    },
    hubWaveRings,
    hubVinylDisc,
    hubDrones,
    hubLotusCrown,
    b2bVariants: {
      cafe_acoustic: b2bCafe,
      grand_piano_lounge: b2bPiano,
      bar_dj_club: b2bBar,
      spa_lanterns: b2bSpa,
    },
    b2bAccentLight,
    b2bCanopyStripMat,
    b2bLanternMat,
    eqBars,
    eqBarMaterials,
    studioTrimMat,
    aiPrismCore,
    aiOuterRings,
    aiLicenseCards,
    heritageVariants: {
      drum_stilt_house: heritageVarStilt,
      lantern_dragon_festival: heritageVarFestival,
      spring_blossom_garden: heritageVarSpring,
    },
    dongSonDrumTop,
    heritageBeaconFlame,
    heritageGlowLight,
    tropicalGardenExtras,
    textures,
  };
}

export function applySpaceThemeToIsland(
  handles: ProceduralDioramaHandles,
  theme: SpaceThemeId,
): void {
  handles.tropicalGardenExtras.visible = theme === 'tropical_garden';
}
