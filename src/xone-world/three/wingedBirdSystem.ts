import * as THREE from 'three';
import type { CreaturePackId, SceneInteractionToast } from '../core/types';
import { disposeGlbObject, enhanceGlbMaterials, fitAndGroundObject } from './loadSafeGlb';

interface ArticulatedBirdRig {
  id: string;
  species: 'lac' | 'phoenix';
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftWingPivot: THREE.Group;
  leftOuterWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
  rightOuterWingPivot: THREE.Group;
  tailPivot: THREE.Group;
  headPivot: THREE.Group;
  hitProxy: THREE.Mesh;
  center: THREE.Vector3;
  radiusX: number;
  radiusZ: number;
  baseAltitude: number;
  speed: number;
  phase: number;
  figureEight: boolean;
  boostTimer: number;
  mixer?: THREE.AnimationMixer;
  glbScene?: THREE.Group;
}

const _posA = new THREE.Vector3();
const _posB = new THREE.Vector3();
const _vel = new THREE.Vector3();

function buildArticulatedBird(
  species: 'lac' | 'phoenix',
): {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftWingPivot: THREE.Group;
  leftOuterWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
  rightOuterWingPivot: THREE.Group;
  tailPivot: THREE.Group;
  headPivot: THREE.Group;
} {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const isPhoenix = species === 'phoenix';
  const scale = isPhoenix ? 1.35 : 0.92;
  bodyGroup.scale.setScalar(scale);

  const primaryMat = new THREE.MeshStandardMaterial({
    color: isPhoenix ? 0xfb923c : 0xfacc15,
    emissive: isPhoenix ? 0xea580c : 0xb45309,
    emissiveIntensity: isPhoenix ? 0.85 : 0.45,
    metalness: 0.82,
    roughness: 0.22,
  });

  const featherTipMat = new THREE.MeshStandardMaterial({
    color: isPhoenix ? 0xfef08a : 0x34d399,
    emissive: isPhoenix ? 0xf59e0b : 0x059669,
    emissiveIntensity: isPhoenix ? 0.95 : 0.55,
    metalness: 0.72,
    roughness: 0.25,
  });

  // Sculpted streamlined torso (LatheGeometry teardrop, never a crude triangle)
  const torsoProfile = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.07, -0.22),
    new THREE.Vector2(0.11, -0.02),
    new THREE.Vector2(0.085, 0.2),
    new THREE.Vector2(0.03, 0.34),
    new THREE.Vector2(0.0, 0.36),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 12), primaryMat);
  torso.rotation.x = Math.PI / 2;
  bodyGroup.add(torso);

  // Articulated neck, crested head & slender Lac beak
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.05, 0.32);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.048, 0.28, 8), primaryMat);
  neck.rotation.x = Math.PI * 0.36;
  neck.position.set(0, 0.06, 0.11);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), primaryMat);
  head.position.set(0, 0.13, 0.23);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.22, 6), featherTipMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.125, 0.37);
  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.24, 5), featherTipMat);
  crest.rotation.x = -Math.PI * 0.42;
  crest.position.set(0, 0.19, 0.16);
  headPivot.add(neck, head, beak, crest);
  bodyGroup.add(headPivot);

  // Articulated fanned tail plumes
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.02, -0.3);
  const plumeCount = isPhoenix ? 5 : 3;
  for (let i = 0; i < plumeCount; i += 1) {
    const spread = (i - (plumeCount - 1) / 2) * 0.22;
    const len = isPhoenix ? 0.72 - Math.abs(spread) * 0.35 : 0.42;
    const plume = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.015, len),
      i % 2 === 0 ? primaryMat : featherTipMat,
    );
    plume.position.set(Math.sin(spread) * len * 0.35, 0, -len * 0.5);
    plume.rotation.y = -spread;
    tailPivot.add(plume);
  }
  bodyGroup.add(tailPivot);

  // Articulated 2-joint wings (inner arm + outer primary feathers)
  const makeWing = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.08, 0.04, 0.04);

    const innerGeo = new THREE.BoxGeometry(0.46, 0.022, 0.22);
    innerGeo.translate(side * 0.23, 0, -0.02);
    const innerWing = new THREE.Mesh(innerGeo, primaryMat);
    pivot.add(innerWing);

    const outerPivot = new THREE.Group();
    outerPivot.position.set(side * 0.45, 0, -0.02);

    for (let f = 0; f < 4; f += 1) {
      const fLen = 0.42 - f * 0.05;
      const featherGeo = new THREE.BoxGeometry(fLen, 0.014, 0.062);
      featherGeo.translate(side * (fLen * 0.5), 0, -f * 0.048);
      const feather = new THREE.Mesh(featherGeo, f === 0 ? featherTipMat : primaryMat);
      feather.rotation.y = side * (-0.08 - f * 0.09);
      outerPivot.add(feather);
    }

    pivot.add(outerPivot);
    return { pivot, outerPivot };
  };

  const left = makeWing(-1);
  const right = makeWing(1);
  bodyGroup.add(left.pivot, right.pivot);

  return {
    root,
    bodyGroup,
    leftWingPivot: left.pivot,
    leftOuterWingPivot: left.outerPivot,
    rightWingPivot: right.pivot,
    rightOuterWingPivot: right.outerPivot,
    tailPivot,
    headPivot,
  };
}

/**
 * Winged Bird Flight System:
 * Drives realistic flapping-and-gliding flight cycles along smooth 3D trajectories
 * with banking roll into turns, click reactions, and AnimationMixer hooks for rigged GLBs.
 */
export class WingedBirdSystem {
  public readonly group = new THREE.Group();
  public readonly clickTargets: THREE.Mesh[] = [];

  private birds: ArticulatedBirdRig[] = [];
  private perchedGlbRoots: Array<{ root: THREE.Object3D; species: 'lac' | 'phoenix' }> = [];
  private currentPack: CreaturePackId = 'all';

  constructor() {
    // 4 Golden Lac Birds circling peacefully over Bến Trống Đồng & the central archipelago
    for (let i = 0; i < 4; i += 1) {
      const rig = buildArticulatedBird('lac');
      const hitProxy = new THREE.Mesh(
        new THREE.SphereGeometry(0.85, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitProxy.userData.birdId = `lac_${i}`;
      hitProxy.layers.set(2);
      rig.root.add(hitProxy);
      this.group.add(rig.root);
      this.clickTargets.push(hitProxy);

      this.birds.push({
        id: `lac_${i}`,
        species: 'lac',
        ...rig,
        hitProxy,
        center: new THREE.Vector3(i < 2 ? 4.8 : 0.4, 0, i < 2 ? 4.2 : 0.5),
        radiusX: i < 2 ? 3.8 + i * 0.9 : 8.5 + (i - 2) * 2.1,
        radiusZ: i < 2 ? 3.4 + i * 0.8 : 7.8 + (i - 2) * 1.9,
        baseAltitude: 4.1 + i * 0.75,
        speed: 0.28 + (i % 2) * 0.06,
        phase: (i / 4) * Math.PI * 2,
        figureEight: i >= 2,
        boostTimer: 0,
      });
    }

    // 2 Radiant Golden Phoenixes gliding high above the Hub & Bay
    for (let i = 0; i < 2; i += 1) {
      const rig = buildArticulatedBird('phoenix');
      const hitProxy = new THREE.Mesh(
        new THREE.SphereGeometry(1.1, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitProxy.userData.birdId = `phoenix_${i}`;
      hitProxy.layers.set(2);
      rig.root.add(hitProxy);
      this.group.add(rig.root);
      this.clickTargets.push(hitProxy);

      this.birds.push({
        id: `phoenix_${i}`,
        species: 'phoenix',
        ...rig,
        hitProxy,
        center: new THREE.Vector3(0, 0, 0),
        radiusX: 11.2 + i * 2.5,
        radiusZ: 9.8 + i * 2.2,
        baseAltitude: 6.8 + i * 1.35,
        speed: 0.22 + i * 0.04,
        phase: i * Math.PI + 0.6,
        figureEight: true,
        boostTimer: 0,
      });
    }
  }

  public setCreaturePack(pack: CreaturePackId): void {
    this.currentPack = pack;
    const showLac = pack === 'all' || pack === 'lac_koi';
    const showPhoenix = pack === 'all' || pack === 'phoenix_qilin';

    for (let i = 0; i < this.birds.length; i += 1) {
      const b = this.birds[i];
      b.root.visible = b.species === 'lac' ? showLac : showPhoenix;
    }
    for (let i = 0; i < this.perchedGlbRoots.length; i += 1) {
      const p = this.perchedGlbRoots[i];
      p.root.visible = p.species === 'lac' ? showLac : showPhoenix;
    }
  }

  public attachRiggedGlb(
    slotId: string,
    glbScene: THREE.Group,
    animations: THREE.AnimationClip[],
    targetHeight = 0.9,
    heritageParent?: THREE.Group,
  ): void {
    const targetSpecies: 'lac' | 'phoenix' = slotId === 'creature_phoenix' ? 'phoenix' : 'lac';
    enhanceGlbMaterials(glbScene, 1.25);

    // Only replace an airborne flying bird if the GLB actually carries flapping animations.
    // Otherwise mount 2 graceful perched copies on the Heritage shore terrace so airborne birds stay flapping!
    if (animations.length > 0) {
      const target = this.birds.find((b) => b.species === targetSpecies && !b.glbScene);
      if (!target) {
        disposeGlbObject(glbScene);
        return;
      }

      fitAndGroundObject(glbScene, targetHeight, 0);
      target.bodyGroup.visible = false;
      target.glbScene = glbScene;
      target.root.add(glbScene);

      const mixer = new THREE.AnimationMixer(glbScene);
      const action = mixer.clipAction(animations[0]);
      action.play();
      target.mixer = mixer;
      return;
    }

    const parent = heritageParent ?? this.group;
    const showThisSpecies =
      targetSpecies === 'lac'
        ? this.currentPack === 'all' || this.currentPack === 'lac_koi'
        : this.currentPack === 'all' || this.currentPack === 'phoenix_qilin';

    const perchedSpots: Array<{ pos: [number, number, number]; rotY: number; heightMult: number }> = [
      { pos: [-1.55, 0.24, 1.42], rotY: 0.65, heightMult: 1.0 },
      { pos: [1.82, 0.24, 0.72], rotY: -0.85, heightMult: 0.88 },
    ];

    perchedSpots.forEach((spot, idx) => {
      const instance = idx === 0 ? glbScene : glbScene.clone(true);
      const wrapper = new THREE.Group();
      wrapper.name = `perched_${slotId}_${idx}`;
      fitAndGroundObject(instance, targetHeight * spot.heightMult, 0);
      wrapper.add(instance);
      wrapper.position.set(spot.pos[0], spot.pos[1], spot.pos[2]);
      wrapper.rotation.y = spot.rotY;
      wrapper.visible = showThisSpecies;
      parent.add(wrapper);
      this.perchedGlbRoots.push({ root: wrapper, species: targetSpecies });
    });
  }

  public triggerInteraction(birdId: string): SceneInteractionToast | null {
    const bird = this.birds.find((b) => b.id === birdId);
    if (!bird) return null;

    bird.boostTimer = 3.2;
    if (bird.species === 'phoenix') {
      return {
        id: `toast-${Date.now()}`,
        title: 'Phượng Hoàng Kim Quang',
        message: 'Đôi cánh phượng hoàng vút cao theo nhịp gió và ánh sáng Vịnh Di Sản.',
        accent: 'gold',
      };
    }
    return {
      id: `toast-${Date.now()}`,
      title: 'Chim Lạc Đông Sơn',
      message: 'Biểu tượng bay ngược chiều kim đồng hồ trên mặt trống đồng — mang nhịp điệu bình yên cho đảo XONE.',
      accent: 'gold',
    };
  }

  private samplePath(bird: ArticulatedBirdRig, t: number, out: THREE.Vector3): void {
    const angle = -t; // Counterclockwise like authentic Dong Son Lac bird motifs
    const x = bird.center.x + Math.cos(angle) * bird.radiusX;
    const z = bird.figureEight
      ? bird.center.z + Math.sin(angle * 2) * (bird.radiusZ * 0.58)
      : bird.center.z + Math.sin(angle) * bird.radiusZ;
    const thermal = Math.sin(t * 0.65 + bird.phase) * 0.65;
    const boostLift = bird.boostTimer > 0 ? Math.sin(Math.min(1, bird.boostTimer / 3.2) * Math.PI) * 1.45 : 0;
    out.set(x, bird.baseAltitude + thermal + boostLift, z);
  }

  public update(delta: number, elapsed: number, windStrength: number, reducedMotion: boolean): void {
    const speedScale = reducedMotion ? 0.35 : 0.85 + windStrength * 0.45;

    for (let i = 0; i < this.birds.length; i += 1) {
      const bird = this.birds[i];
      if (!bird.root.visible) continue;

      if (bird.boostTimer > 0) {
        bird.boostTimer = Math.max(0, bird.boostTimer - delta);
      }

      const boostMult = bird.boostTimer > 0 ? 1.45 : 1.0;
      const t = elapsed * bird.speed * speedScale + bird.phase;

      this.samplePath(bird, t, _posA);
      this.samplePath(bird, t + 0.04, _posB);

      bird.root.position.copy(_posA);
      _vel.subVectors(_posB, _posA).normalize();

      // Orient cleanly along flight direction
      const headingY = Math.atan2(_vel.x, _vel.z);
      const pitchX = -Math.asin(THREE.MathUtils.clamp(_vel.y, -0.6, 0.6));
      bird.root.rotation.y = headingY;
      bird.root.rotation.x = pitchX;

      // Bank gently into turns
      const bankAngle = Math.sin(t * (bird.figureEight ? 2 : 1)) * 0.34;
      bird.bodyGroup.rotation.z = THREE.MathUtils.damp(bird.bodyGroup.rotation.z, bankAngle, 5, delta);

      // Update GLB AnimationMixer if rigged model attached
      if (bird.mixer) {
        bird.mixer.update(delta * boostMult * (0.9 + windStrength * 0.3));
        continue;
      }

      // Realistic flap-and-glide cycle (3.5s flap burst -> 2.5s serene wings-out glide)
      const cyclePos = (elapsed + bird.phase * 1.7) % 6.0;
      const isFlapping = cyclePos < 3.4 || bird.boostTimer > 0;
      const flapFreq = (bird.species === 'phoenix' ? 5.6 : 7.4) * boostMult;
      const flapWave = Math.sin(elapsed * flapFreq + bird.phase * 4);

      const targetInner = isFlapping ? flapWave * 0.62 : 0.14 + Math.sin(elapsed * 1.4) * 0.05;
      const targetOuter = isFlapping
        ? Math.sin(elapsed * flapFreq - 0.65 + bird.phase * 4) * 0.48
        : -0.06;

      bird.leftWingPivot.rotation.z = THREE.MathUtils.damp(bird.leftWingPivot.rotation.z, targetInner, 14, delta);
      bird.rightWingPivot.rotation.z = THREE.MathUtils.damp(bird.rightWingPivot.rotation.z, -targetInner, 14, delta);
      bird.leftOuterWingPivot.rotation.z = THREE.MathUtils.damp(bird.leftOuterWingPivot.rotation.z, targetOuter, 12, delta);
      bird.rightOuterWingPivot.rotation.z = THREE.MathUtils.damp(bird.rightOuterWingPivot.rotation.z, -targetOuter, 12, delta);

      bird.tailPivot.rotation.x = isFlapping ? -flapWave * 0.12 : 0.05;
      bird.headPivot.rotation.x = Math.sin(elapsed * 2.1 + bird.phase) * 0.06;
    }
  }

  public dispose(): void {
    this.birds.forEach((b) => {
      b.mixer?.stopAllAction();
      if (b.glbScene) {
        disposeGlbObject(b.glbScene);
      }
    });
    this.perchedGlbRoots.forEach((p) => {
      p.root.parent?.remove(p.root);
      disposeGlbObject(p.root);
    });
    this.perchedGlbRoots.length = 0;
    this.birds.length = 0;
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
