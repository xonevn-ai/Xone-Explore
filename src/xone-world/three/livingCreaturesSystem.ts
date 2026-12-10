import * as THREE from 'three';
import type { CreaturePackId, SceneInteractionToast } from '../core/types';
import { disposeGlbObject, enhanceGlbMaterials, fitAndGroundObject } from './loadSafeGlb';

type CreatureState = 'idle_breathe' | 'look_around' | 'gentle_action' | 'happy_reaction';

interface KoiFishRig {
  root: THREE.Group;
  bodySegments: THREE.Object3D[];
  tailPivot: THREE.Group;
  center: THREE.Vector3;
  orbitRadius: number;
  speed: number;
  phase: number;
  attractedTo: THREE.Vector3 | null;
  attractTimer: number;
}

interface GuardianCreatureRig {
  id: 'qilin' | 'sacred_turtle' | 'perched_crane';
  slotId: string;
  root: THREE.Group;
  proceduralBody: THREE.Group;
  torso: THREE.Object3D;
  headPivot: THREE.Object3D;
  tailPivot: THREE.Object3D;
  auraRing: THREE.Mesh;
  auraMat: THREE.MeshBasicMaterial;
  hitProxy: THREE.Mesh;
  state: CreatureState;
  stateTimer: number;
  baseY: number;
  toastTitle: string;
  toastMessage: string;
  mixer?: THREE.AnimationMixer;
  glbScene?: THREE.Group;
}

interface ButterflyRig {
  root: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  anchor: THREE.Vector3;
  radius: number;
  phase: number;
  speed: number;
}

interface WaterRippleRing {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
}

function buildKoiFish(isGold: boolean): {
  root: THREE.Group;
  bodySegments: THREE.Object3D[];
  tailPivot: THREE.Group;
} {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: isGold ? 0xfacc15 : 0xf8fafc,
    emissive: isGold ? 0xca8a04 : 0x7c2d12,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.25,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: isGold ? 0xf97316 : 0xef4444,
    emissive: 0x9a3412,
    emissiveIntensity: 0.3,
    roughness: 0.28,
  });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), bodyMat);
  head.scale.set(0.85, 0.72, 1.35);
  head.position.z = 0.14;

  const spot = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), accentMat);
  spot.scale.set(0.9, 0.45, 1.15);
  spot.position.set(0, 0.045, 0.12);

  const mid = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), bodyMat);
  mid.scale.set(0.75, 0.68, 1.35);
  mid.position.z = -0.02;

  const rear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 8), accentMat);
  rear.rotation.x = -Math.PI / 2;
  rear.position.z = -0.2;

  const tailPivot = new THREE.Group();
  tailPivot.position.z = -0.28;
  const tailFin = new THREE.Mesh(
    new THREE.ConeGeometry(0.095, 0.18, 4),
    new THREE.MeshStandardMaterial({
      color: isGold ? 0xfef08a : 0xfca5a5,
      transparent: true,
      opacity: 0.88,
      roughness: 0.3,
    }),
  );
  tailFin.rotation.x = Math.PI / 2;
  tailFin.scale.set(0.25, 1.0, 1.0);
  tailFin.position.z = -0.08;
  tailPivot.add(tailFin);

  // Side pectoral fins
  [-1, 1].forEach((side) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.07), bodyMat);
    fin.position.set(side * 0.1, -0.02, 0.06);
    fin.rotation.y = side * -0.45;
    root.add(fin);
  });

  root.add(head, spot, mid, rear, tailPivot);
  return { root, bodySegments: [mid, rear], tailPivot };
}

function buildQilinGuardian(): {
  proceduralBody: THREE.Group;
  torso: THREE.Object3D;
  headPivot: THREE.Object3D;
  tailPivot: THREE.Object3D;
} {
  const proceduralBody = new THREE.Group();
  const bronzeJadeMat = new THREE.MeshStandardMaterial({
    color: 0xd4a442,
    emissive: 0x713f12,
    emissiveIntensity: 0.25,
    metalness: 0.82,
    roughness: 0.26,
  });
  const maneEmeraldMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 0.45,
    metalness: 0.55,
    roughness: 0.3,
  });

  // Stone lotus plinth
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.56, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.2 }),
  );
  plinth.position.y = 0.08;
  proceduralBody.add(plinth);

  const torso = new THREE.Group();
  torso.position.y = 0.62;
  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.36, 8, 12), bronzeJadeMat);
  chest.rotation.x = Math.PI / 2;
  chest.castShadow = true;
  torso.add(chest);

  // 4 sculpted legs
  [
    [-0.14, -0.26, 0.18],
    [0.14, -0.26, 0.18],
    [-0.14, -0.26, -0.18],
    [0.14, -0.26, -0.18],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.44, 8), bronzeJadeMat);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    torso.add(leg);
  });

  // Articulated proud neck + horned Qilin head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.14, 0.28);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.34, 10), bronzeJadeMat);
  neck.rotation.x = 0.32;
  neck.position.set(0, 0.12, 0.06);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.28), bronzeJadeMat);
  head.position.set(0, 0.28, 0.16);
  const mane = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), maneEmeraldMat);
  mane.position.set(0, 0.24, 0.04);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.24, 8), maneEmeraldMat);
  horn.position.set(0, 0.44, 0.16);
  horn.rotation.x = -0.35;
  headPivot.add(neck, head, mane, horn);
  torso.add(headPivot);

  // Flowing emerald tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.08, -0.32);
  const tailPlume = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.38, 8), maneEmeraldMat);
  tailPlume.rotation.x = -0.65;
  tailPlume.position.set(0, 0.12, -0.14);
  tailPivot.add(tailPlume);
  torso.add(tailPivot);

  proceduralBody.add(torso);
  return { proceduralBody, torso, headPivot, tailPivot };
}

function buildSacredTurtle(): {
  proceduralBody: THREE.Group;
  torso: THREE.Object3D;
  headPivot: THREE.Object3D;
  tailPivot: THREE.Object3D;
} {
  const proceduralBody = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    emissive: 0x064e3b,
    emissiveIntensity: 0.35,
    metalness: 0.52,
    roughness: 0.32,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x92400e,
    emissiveIntensity: 0.3,
    metalness: 0.85,
    roughness: 0.24,
  });

  const torso = new THREE.Group();
  torso.position.y = 0.22;

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    shellMat,
  );
  shell.scale.set(0.95, 0.72, 1.18);
  shell.castShadow = true;

  const shellRim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.045, 8, 24), goldMat);
  shellRim.rotation.x = Math.PI / 2;
  shellRim.scale.set(0.96, 1.16, 1);
  torso.add(shell, shellRim);

  // 4 gentle flippers
  [
    [-0.38, -0.04, 0.25, 0.45],
    [0.38, -0.04, 0.25, -0.45],
    [-0.34, -0.04, -0.26, -0.35],
    [0.34, -0.04, -0.26, 0.35],
  ].forEach(([fx, fy, fz, ry]) => {
    const flipper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.14), goldMat);
    flipper.position.set(fx, fy, fz);
    flipper.rotation.y = ry;
    torso.add(flipper);
  });

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.04, 0.48);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 8), goldMat);
  neck.rotation.x = Math.PI * 0.38;
  neck.position.set(0, 0.06, 0.08);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldMat);
  head.scale.set(0.9, 0.85, 1.2);
  head.position.set(0, 0.12, 0.2);
  headPivot.add(neck, head);
  torso.add(headPivot);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.0, -0.48);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 6), goldMat);
  tail.rotation.x = -Math.PI / 2;
  tail.position.z = -0.08;
  tailPivot.add(tail);
  torso.add(tailPivot);

  proceduralBody.add(torso);
  return { proceduralBody, torso, headPivot, tailPivot };
}

function buildPerchedCrane(): {
  proceduralBody: THREE.Group;
  torso: THREE.Object3D;
  headPivot: THREE.Object3D;
  tailPivot: THREE.Object3D;
} {
  const proceduralBody = new THREE.Group();
  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0x713f12,
    emissiveIntensity: 0.22,
    metalness: 0.4,
    roughness: 0.32,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.88,
    roughness: 0.2,
  });

  // Slender legs
  [-0.07, 0.07].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.56, 6), goldMat);
    leg.position.set(lx, 0.28, 0);
    proceduralBody.add(leg);
  });

  const torso = new THREE.Group();
  torso.position.y = 0.62;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), pearlMat);
  body.scale.set(0.82, 0.78, 1.38);
  body.castShadow = true;
  torso.add(body);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.08, 0.18);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.042, 0.38, 8), pearlMat);
  neck.position.set(0, 0.18, 0.04);
  neck.rotation.x = 0.16;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), pearlMat);
  head.position.set(0, 0.37, 0.08);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.22, 6), goldMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.36, 0.22);
  headPivot.add(neck, head, beak);
  torso.add(headPivot);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.02, -0.22);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 6), goldMat);
  tail.rotation.x = -Math.PI * 0.65;
  tail.position.set(0, -0.05, -0.1);
  tailPivot.add(tail);
  torso.add(tailPivot);

  proceduralBody.add(torso);
  return { proceduralBody, torso, headPivot, tailPivot };
}

/**
 * Interactive Living Creatures System:
 * - Koi Fish school swimming in S-curves in the Heritage Lotus Cove (attracted to water clicks!)
 * - Sacred Guardian Creatures (Kỳ Lân, Rùa Thần Quy, Hạc Lạc đậu bến) with state-machine behaviors
 * - Articulated Butterflies fluttering over flower beds
 * - Built-in AnimationMixer hooks for drop-in rigged .glb replacements.
 */
export class LivingCreaturesSystem {
  public readonly group = new THREE.Group();
  public readonly clickTargets: THREE.Mesh[] = [];

  private koiGroup = new THREE.Group();
  private koiList: KoiFishRig[] = [];

  private guardiansGroup = new THREE.Group();
  private guardians: GuardianCreatureRig[] = [];

  private butterfliesGroup = new THREE.Group();
  private butterflies: ButterflyRig[] = [];

  private ripplePool: WaterRippleRing[] = [];

  constructor() {
    this.group.add(this.koiGroup, this.guardiansGroup, this.butterfliesGroup);

    // 1. Koi Fish School (6 koi around the Heritage Lotus Cove & Wooden Pier)
    const koiCenters = [
      new THREE.Vector3(6.4, -0.22, 7.7),
      new THREE.Vector3(5.6, -0.22, 8.6),
      new THREE.Vector3(7.6, -0.22, 7.2),
      new THREE.Vector3(4.3, -0.22, 8.4),
      new THREE.Vector3(6.9, -0.22, 9.1),
      new THREE.Vector3(8.4, -0.22, 8.2),
    ];
    koiCenters.forEach((center, idx) => {
      const koi = buildKoiFish(idx % 2 === 0);
      this.koiGroup.add(koi.root);
      this.koiList.push({
        ...koi,
        center,
        orbitRadius: 0.95 + (idx % 3) * 0.42,
        speed: 0.72 + (idx % 3) * 0.18,
        phase: idx * 1.15,
        attractedTo: null,
        attractTimer: 0,
      });
    });

    // 2. Three Sacred Guardian Creatures
    const guardianDefs: Array<{
      id: GuardianCreatureRig['id'];
      slotId: string;
      pos: [number, number, number];
      rotY: number;
      builder: () => {
        proceduralBody: THREE.Group;
        torso: THREE.Object3D;
        headPivot: THREE.Object3D;
        tailPivot: THREE.Object3D;
      };
      toastTitle: string;
      toastMessage: string;
    }> = [
      {
        id: 'qilin',
        slotId: 'creature_qilin',
        pos: [3.35, 0.22, 4.95],
        rotY: -0.7,
        builder: buildQilinGuardian,
        toastTitle: 'Kỳ Lân Hộ Vệ',
        toastMessage:
          'Linh vật cát tường canh giữ Bến Trống Đồng — biểu trưng cho sự hòa hợp và âm nhạc lan tỏa.',
      },
      {
        id: 'sacred_turtle',
        slotId: 'creature_sacred_turtle',
        pos: [5.5, 0.08, 6.75],
        rotY: -0.35,
        builder: buildSacredTurtle,
        toastTitle: 'Rùa Thần Quy',
        toastMessage:
          'Dáng rùa thần yên bình bên hồ sen di sản, gợi nhắc chiều sâu văn hóa bền bỉ của người Việt.',
      },
      {
        id: 'perched_crane',
        slotId: 'creature_perched_crane',
        pos: [6.85, 0.22, 7.6],
        rotY: -2.1,
        builder: buildPerchedCrane,
        toastTitle: 'Hạc Lạc Ven Bến',
        toastMessage:
          'Chim Hạc dừng chân bên bến thuyền gỗ lắng nghe tiếng trống đồng và sóng Vịnh Di Sản.',
      },
    ];

    guardianDefs.forEach((def, idx) => {
      const root = new THREE.Group();
      root.position.set(def.pos[0], def.pos[1], def.pos[2]);
      root.rotation.y = def.rotY;

      const built = def.builder();
      root.add(built.proceduralBody);

      const auraMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.68, 28), auraMat);
      auraRing.rotation.x = -Math.PI / 2;
      auraRing.position.y = 0.05;
      root.add(auraRing);

      const hitProxy = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.68, 1.35, 10),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitProxy.position.y = 0.65;
      hitProxy.userData.creatureId = def.id;
      hitProxy.layers.set(2);
      root.add(hitProxy);

      this.guardiansGroup.add(root);
      this.clickTargets.push(hitProxy);

      this.guardians.push({
        id: def.id,
        slotId: def.slotId,
        root,
        ...built,
        auraRing,
        auraMat,
        hitProxy,
        state: idx % 2 === 0 ? 'idle_breathe' : 'look_around',
        stateTimer: 2.5 + idx * 1.4,
        baseY: def.pos[1],
        toastTitle: def.toastTitle,
        toastMessage: def.toastMessage,
      });
    });

    // 3. Fluttering Butterflies over B2B & Heritage flower beds
    const butterflyAnchors = [
      new THREE.Vector3(-4.2, 0.9, -3.4),
      new THREE.Vector3(-6.7, 1.0, -2.9),
      new THREE.Vector3(4.3, 1.1, 6.0),
      new THREE.Vector3(7.6, 1.0, 4.9),
      new THREE.Vector3(-2.6, 0.9, 3.8),
      new THREE.Vector3(2.8, 0.95, -2.8),
    ];
    const wingColors = [0x34d399, 0xfacc15, 0xf9a8d4, 0x38bdf8, 0xfde047, 0x2dd4bf];

    butterflyAnchors.forEach((anchor, idx) => {
      const root = new THREE.Group();
      const wingMat = new THREE.MeshStandardMaterial({
        color: wingColors[idx % wingColors.length],
        emissive: wingColors[idx % wingColors.length],
        emissiveIntensity: 0.55,
        side: THREE.DoubleSide,
        roughness: 0.3,
      });
      const leftGeo = new THREE.PlaneGeometry(0.16, 0.12);
      leftGeo.translate(-0.08, 0, 0);
      const rightGeo = new THREE.PlaneGeometry(0.16, 0.12);
      rightGeo.translate(0.08, 0, 0);

      const leftWing = new THREE.Mesh(leftGeo, wingMat);
      const rightWing = new THREE.Mesh(rightGeo, wingMat);
      leftWing.rotation.x = Math.PI / 2;
      rightWing.rotation.x = Math.PI / 2;
      root.add(leftWing, rightWing);
      root.position.copy(anchor);
      this.butterfliesGroup.add(root);

      this.butterflies.push({
        root,
        leftWing,
        rightWing,
        anchor,
        radius: 0.75 + (idx % 3) * 0.25,
        phase: idx * 1.35,
        speed: 1.1 + (idx % 3) * 0.25,
      });
    });

    // 4. Water click ripple pool (spawns when user clicks on the water surface)
    const rippleGeo = new THREE.RingGeometry(0.22, 0.34, 32);
    rippleGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 8; i += 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x6ee7b7,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(rippleGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.ripplePool.push({ mesh, mat, age: 99, maxAge: 1.6 });
    }
  }

  public setCreaturePack(pack: CreaturePackId): void {
    this.koiGroup.visible = pack === 'all' || pack === 'lac_koi';
    this.butterfliesGroup.visible = pack === 'all' || pack === 'turtle_butterflies';

    for (let i = 0; i < this.guardians.length; i += 1) {
      const g = this.guardians[i];
      if (g.id === 'qilin') {
        g.root.visible = pack === 'all' || pack === 'phoenix_qilin';
      } else if (g.id === 'sacred_turtle') {
        g.root.visible = pack === 'all' || pack === 'turtle_butterflies';
      } else {
        g.root.visible = pack === 'all' || pack === 'lac_koi';
      }
    }
  }

  public attachRiggedGlb(
    slotId: string,
    glbScene: THREE.Group,
    animations: THREE.AnimationClip[],
    targetHeight?: number,
  ): void {
    const guardian = this.guardians.find((g) => g.slotId === slotId);
    if (!guardian) {
      disposeGlbObject(glbScene);
      return;
    }

    const desiredHeight = targetHeight ?? (slotId === 'creature_sacred_turtle' ? 0.72 : 1.35);
    fitAndGroundObject(glbScene, desiredHeight, 0);
    enhanceGlbMaterials(glbScene, 1.25);

    guardian.proceduralBody.visible = false;
    guardian.glbScene = glbScene;
    guardian.root.add(glbScene);

    if (animations.length > 0) {
      const mixer = new THREE.AnimationMixer(glbScene);
      const action = mixer.clipAction(animations[0]);
      action.play();
      guardian.mixer = mixer;
    }
  }

  public spawnWaterRipple(worldPoint: THREE.Vector3): SceneInteractionToast {
    const free = this.ripplePool.find((r) => r.age >= r.maxAge) ?? this.ripplePool[0];
    free.mesh.position.set(worldPoint.x, -0.12, worldPoint.z);
    free.age = 0;
    free.mesh.visible = true;

    // Attract nearby Koi fish toward the click point
    let attractedCount = 0;
    for (let i = 0; i < this.koiList.length; i += 1) {
      const koi = this.koiList[i];
      if (koi.root.position.distanceTo(worldPoint) < 12) {
        koi.attractedTo = new THREE.Vector3(worldPoint.x, -0.22, worldPoint.z);
        koi.attractTimer = 4.5;
        attractedCount += 1;
      }
    }

    return {
      id: `water-${Date.now()}`,
      title: 'Gợn sóng Vịnh Di Sản',
      message:
        attractedCount > 0
          ? `Vòng sóng lan tỏa — ${attractedCount} chú cá Koi đang bơi lại gần mặt nước!`
          : 'Gợn sóng lan nhẹ trên mặt vịnh phản chiếu bầu trời.',
      accent: 'emerald',
    };
  }

  public triggerCreatureInteraction(creatureId: string): SceneInteractionToast | null {
    const guardian = this.guardians.find((g) => g.id === creatureId);
    if (!guardian) return null;

    guardian.state = 'happy_reaction';
    guardian.stateTimer = 3.0;
    guardian.auraMat.opacity = 0.85;
    guardian.auraRing.scale.setScalar(0.8);

    return {
      id: `creature-${Date.now()}`,
      title: guardian.toastTitle,
      message: guardian.toastMessage,
      accent: 'gold',
    };
  }

  public update(delta: number, elapsed: number, reducedMotion: boolean): void {
    // 1. Koi Fish S-curve swimming & click attraction
    if (this.koiGroup.visible && !reducedMotion) {
      for (let i = 0; i < this.koiList.length; i += 1) {
        const koi = this.koiList[i];
        let targetX: number;
        let targetZ: number;

        if (koi.attractedTo && koi.attractTimer > 0) {
          koi.attractTimer -= delta;
          const angle = elapsed * 1.4 + koi.phase;
          targetX = koi.attractedTo.x + Math.cos(angle) * 0.65;
          targetZ = koi.attractedTo.z + Math.sin(angle) * 0.65;
        } else {
          const t = elapsed * koi.speed + koi.phase;
          targetX = koi.center.x + Math.cos(t) * koi.orbitRadius;
          targetZ = koi.center.z + Math.sin(t * 1.5) * (koi.orbitRadius * 0.72);
        }

        const dx = targetX - koi.root.position.x;
        const dz = targetZ - koi.root.position.z;
        const moveStep = Math.min(1, delta * 2.2);
        koi.root.position.x += dx * moveStep;
        koi.root.position.z += dz * moveStep;
        koi.root.position.y = -0.22 + Math.sin(elapsed * 2.2 + koi.phase) * 0.03;

        if (Math.hypot(dx, dz) > 0.005) {
          const targetRotY = Math.atan2(dx, dz);
          const diff = ((targetRotY - koi.root.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          koi.root.rotation.y += diff * Math.min(1, delta * 5.0);
        }

        const swimWave = Math.sin(elapsed * 7.5 + koi.phase * 3);
        koi.tailPivot.rotation.y = swimWave * 0.48;
        koi.bodySegments[1].rotation.y = swimWave * 0.16;
      }
    }

    // 2. Guardian creatures continuous state machine
    for (let i = 0; i < this.guardians.length; i += 1) {
      const g = this.guardians[i];
      if (!g.root.visible) continue;

      if (g.mixer) {
        g.mixer.update(delta * (g.state === 'happy_reaction' ? 1.65 : 1.0));
      }

      g.stateTimer -= delta;
      if (g.stateTimer <= 0) {
        if (g.state === 'happy_reaction' || g.state === 'gentle_action') {
          g.state = 'idle_breathe';
          g.stateTimer = 3.2 + (i % 3) * 1.1;
        } else if (g.state === 'idle_breathe') {
          g.state = 'look_around';
          g.stateTimer = 2.8;
        } else {
          g.state = 'gentle_action';
          g.stateTimer = 2.4;
        }
      }

      // Rhythmic breathing
      const breathe = 1 + Math.sin(elapsed * 2.4 + i) * 0.025;
      g.torso.scale.set(1, breathe, 1);

      // State-specific kinematics
      if (g.state === 'happy_reaction') {
        const hop = Math.abs(Math.sin(elapsed * 6.5)) * 0.16;
        g.root.position.y = g.baseY + hop;
        g.headPivot.rotation.y = Math.sin(elapsed * 5.5) * 0.28;
        g.tailPivot.rotation.y = Math.sin(elapsed * 9.0) * 0.42;
        g.auraRing.scale.setScalar(g.auraRing.scale.x + delta * 0.85);
        g.auraMat.opacity = Math.max(0, g.auraMat.opacity - delta * 0.42);
      } else {
        g.root.position.y = THREE.MathUtils.damp(g.root.position.y, g.baseY, 8, delta);
        const lookTarget =
          g.state === 'look_around' ? Math.sin(elapsed * 1.3 + i * 2) * 0.45 : 0;
        const nodTarget =
          g.state === 'gentle_action' ? Math.sin(elapsed * 3.1 + i) * 0.18 : 0;
        g.headPivot.rotation.y = THREE.MathUtils.damp(g.headPivot.rotation.y, lookTarget, 4, delta);
        g.headPivot.rotation.x = THREE.MathUtils.damp(g.headPivot.rotation.x, nodTarget, 5, delta);
        g.tailPivot.rotation.y = Math.sin(elapsed * 2.2 + i) * 0.18;
        if (g.auraMat.opacity > 0.01) {
          g.auraMat.opacity = Math.max(0, g.auraMat.opacity - delta * 0.6);
        }
      }
    }

    // 3. Butterflies fluttering over flower beds
    if (this.butterfliesGroup.visible && !reducedMotion) {
      for (let i = 0; i < this.butterflies.length; i += 1) {
        const b = this.butterflies[i];
        const t = elapsed * b.speed + b.phase;
        const nx = b.anchor.x + Math.sin(t) * b.radius;
        const nz = b.anchor.z + Math.cos(t * 1.3) * b.radius;
        const ny = b.anchor.y + Math.sin(t * 2.4) * 0.26;
        b.root.rotation.y = Math.atan2(nx - b.root.position.x, nz - b.root.position.z);
        b.root.position.set(nx, ny, nz);

        const flap = Math.sin(elapsed * 19 + b.phase * 5) * 0.82;
        b.leftWing.rotation.z = flap;
        b.rightWing.rotation.z = -flap;
      }
    }

    // 4. Water click ripple expansion
    for (let i = 0; i < this.ripplePool.length; i += 1) {
      const r = this.ripplePool[i];
      if (r.age >= r.maxAge) continue;
      r.age += delta;
      const t = r.age / r.maxAge;
      if (t >= 1) {
        r.mesh.visible = false;
      } else {
        const s = 0.6 + t * 5.2;
        r.mesh.scale.set(s, 1, s);
        r.mat.opacity = (1 - t) * 0.72;
      }
    }
  }

  public dispose(): void {
    this.guardians.forEach((g) => {
      g.mixer?.stopAllAction();
      if (g.glbScene) {
        disposeGlbObject(g.glbScene);
      }
    });
    this.guardians.length = 0;
    this.koiList.length = 0;
    this.butterflies.length = 0;
    this.clickTargets.length = 0;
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
