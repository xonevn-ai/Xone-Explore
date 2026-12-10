import * as THREE from 'three';
import type { ZoneId } from '../core/types';
import {
  disposeGlbObject,
  enhanceGlbMaterials,
  fitAndGroundObject,
  loadSafeGlb,
} from './loadSafeGlb';
import type { SlotMountTarget } from './proceduralProps';

export type AssetSlotBehavior =
  | 'static'
  | 'foliage-sway'
  | 'winged-bird'
  | 'living-creature'
  | 'audio-reactive'
  | 'slow-spin';

export interface AssetInstanceTransform {
  position: [number, number, number];
  rotationY: number;
  scale?: number;
}

export interface AssetSlotEntry {
  slotId: string;
  glbFile: string;
  parentZone: ZoneId;
  targetHeight: number;
  position: [number, number, number];
  rotationY: number;
  behavior: AssetSlotBehavior;
  instances?: AssetInstanceTransform[];
  placeholderGroup?: THREE.Object3D;
}

export const OPTIONAL_SKYBOX_FILES = {
  sunset: 'sky/sky-sunset.webp',
  mist: 'sky/sky-mist.webp',
  day: 'sky/sky-day.webp',
} as const;

/**
 * Complete plug-and-play registry for replacing procedural assemblies with real
 * XONE Media .glb models (placed under `${assetBaseUrl}/models/*.glb`) with zero refactoring.
 * Each slot mounts cleanly into its exact variant container via `slotMountMap`.
 */
export const ASSET_SLOT_MANIFEST: AssetSlotEntry[] = [
  // Hub slots (each variant mounts inside its own variant Group so zero overlap occurs)
  { slotId: 'hub_podium', glbFile: 'models/xone-podium.glb', parentZone: 'hub', targetHeight: 0.62, position: [0, 0, 0], rotationY: 0, behavior: 'static' },
  { slotId: 'hub_x_gate', glbFile: 'models/xone-x-gate.glb', parentZone: 'hub', targetHeight: 3.05, position: [0, 0.48, -1.55], rotationY: 0, behavior: 'audio-reactive' },
  { slotId: 'hub_neon_sign', glbFile: 'models/xone-neon-sign.glb', parentZone: 'hub', targetHeight: 2.05, position: [-3.35, 0.18, -0.35], rotationY: 0.36, behavior: 'audio-reactive' },
  { slotId: 'hub_music_neon', glbFile: 'models/xone-music-neon.glb', parentZone: 'hub', targetHeight: 2.2, position: [0, 0.64, -0.2], rotationY: 0, behavior: 'audio-reactive' },
  { slotId: 'hub_logo_drone', glbFile: 'models/xone-logo-drone.glb', parentZone: 'hub', targetHeight: 1.05, position: [1.65, 2.9, 0.95], rotationY: 0.4, behavior: 'slow-spin' },
  { slotId: 'hub_vinyl_turntable', glbFile: 'models/vinyl-turntable.glb', parentZone: 'hub', targetHeight: 0.92, position: [0, 0.62, 0.92], rotationY: 0.15, behavior: 'slow-spin' },
  { slotId: 'hub_lotus_pedestal', glbFile: 'models/dai-hoa-sen.glb', parentZone: 'hub', targetHeight: 1.6, position: [0, 0.62, 0], rotationY: 0, behavior: 'slow-spin' },

  // B2B slots (cafe vs grand piano mount into separate b2bVariants containers)
  { slotId: 'b2b_arch', glbFile: 'models/art-deco-arch.glb', parentZone: 'b2b_spaces', targetHeight: 3.4, position: [0, 0.28, -0.6], rotationY: 0, behavior: 'static' },
  { slotId: 'b2b_cafe_set', glbFile: 'models/cafe-set.glb', parentZone: 'b2b_spaces', targetHeight: 1.25, position: [0, 0.28, 0.25], rotationY: 0, behavior: 'static' },
  { slotId: 'b2b_grand_piano', glbFile: 'models/grand-piano.glb', parentZone: 'b2b_spaces', targetHeight: 1.45, position: [0, 0.28, 0.15], rotationY: 0.18, behavior: 'static' },
  { slotId: 'b2b_coffee_tree', glbFile: 'models/coffee-tree.glb', parentZone: 'b2b_spaces', targetHeight: 2.3, position: [-8.0, 0.12, -5.2], rotationY: 0.2, behavior: 'foliage-sway' },
  { slotId: 'b2b_world_tree', glbFile: 'models/world-tree.glb', parentZone: 'b2b_spaces', targetHeight: 3.1, position: [-8.4, 0.1, -3.1], rotationY: 1.1, behavior: 'foliage-sway' },
  { slotId: 'b2b_monstera', glbFile: 'models/monstera.glb', parentZone: 'b2b_spaces', targetHeight: 1.05, position: [-4.1, 0.18, -5.9], rotationY: 0.4, behavior: 'foliage-sway' },
  { slotId: 'b2b_hydrangea', glbFile: 'models/hydrangea.glb', parentZone: 'b2b_spaces', targetHeight: 0.72, position: [-3.5, 0.16, -5.7], rotationY: 0.9, behavior: 'foliage-sway' },
  { slotId: 'b2b_tulip_gold', glbFile: 'models/tulip-gold.glb', parentZone: 'b2b_spaces', targetHeight: 0.62, position: [-6.9, 0.16, -2.2], rotationY: 0.3, behavior: 'foliage-sway' },

  // Audio Studio slots (paired left/right speakers via instances array)
  { slotId: 'studio_dj_booth', glbFile: 'models/dj-studio-booth.glb', parentZone: 'audio_studio', targetHeight: 1.28, position: [0, 0.28, 0.45], rotationY: 0, behavior: 'audio-reactive' },
  {
    slotId: 'studio_concert_speakers',
    glbFile: 'models/concert-speakers.glb',
    parentZone: 'audio_studio',
    targetHeight: 2.25,
    position: [0, 0.28, -0.65],
    rotationY: 0,
    behavior: 'audio-reactive',
    instances: [
      { position: [-2.05, 0.28, -0.65], rotationY: 0.22, scale: 1.0 },
      { position: [2.05, 0.28, -0.65], rotationY: -0.22, scale: 1.0 },
    ],
  },

  // AI Market slots
  { slotId: 'ai_crystal', glbFile: 'models/ai-crystal.glb', parentZone: 'ai_market', targetHeight: 2.25, position: [0, 0.86, 0], rotationY: 0, behavior: 'slow-spin' },
  { slotId: 'ai_lotus_base', glbFile: 'models/dai-hoa-sen.glb', parentZone: 'ai_market', targetHeight: 0.95, position: [0, 0.18, 0], rotationY: 0.4, behavior: 'static' },

  // Heritage & Bay slots (Karst peaks surround the scenic horizon bay via instances)
  { slotId: 'heritage_bamboo_arch', glbFile: 'models/cong-vom-tre.glb', parentZone: 'ben_trong_dong', targetHeight: 3.4, position: [-2.15, 0.22, -1.75], rotationY: -0.72, behavior: 'foliage-sway' },
  { slotId: 'heritage_dong_son_drum', glbFile: 'models/trong-dong.glb', parentZone: 'ben_trong_dong', targetHeight: 1.5, position: [-0.2, 0.48, 0.25], rotationY: 0, behavior: 'slow-spin' },
  { slotId: 'heritage_stilt_house', glbFile: 'models/nha-san.glb', parentZone: 'ben_trong_dong', targetHeight: 2.55, position: [1.45, 0.28, -1.15], rotationY: -0.62, behavior: 'static' },
  { slotId: 'heritage_pavilion', glbFile: 'models/nha-hoi-cha.glb', parentZone: 'ben_trong_dong', targetHeight: 2.35, position: [1.85, 0.24, 1.35], rotationY: -1.1, behavior: 'static' },
  { slotId: 'heritage_pier', glbFile: 'models/ben-thuyen.glb', parentZone: 'ben_trong_dong', targetHeight: 1.1, position: [6.4, -0.08, 8.2], rotationY: -0.45, behavior: 'static' },
  { slotId: 'heritage_beacon', glbFile: 'models/dai-lua-hieu.glb', parentZone: 'ben_trong_dong', targetHeight: 2.2, position: [-2.1, 0.22, 2.25], rotationY: 0.3, behavior: 'audio-reactive' },
  { slotId: 'heritage_bamboo_grove', glbFile: 'models/tre-lang.glb', parentZone: 'ben_trong_dong', targetHeight: 3.1, position: [8.3, 0.12, 4.2], rotationY: 0.15, behavior: 'foliage-sway' },
  { slotId: 'heritage_apricot_tree', glbFile: 'models/mai-vang.glb', parentZone: 'ben_trong_dong', targetHeight: 2.35, position: [3.7, 0.2, 6.2], rotationY: 0.8, behavior: 'foliage-sway' },
  { slotId: 'bay_boulder', glbFile: 'models/da-tang.glb', parentZone: 'ben_trong_dong', targetHeight: 1.5, position: [9.4, -0.2, 6.6], rotationY: 0.5, behavior: 'static' },
  {
    slotId: 'bay_karst_peak',
    glbFile: 'models/nui-karst.glb',
    parentZone: 'hub',
    targetHeight: 15.5,
    position: [-28, -0.5, -38],
    rotationY: 0.2,
    behavior: 'static',
    instances: [
      { position: [-42, -0.4, -36], rotationY: 0.35, scale: 1.15 },
      { position: [-18, -0.4, -52], rotationY: 1.25, scale: 1.35 },
      { position: [12, -0.4, -54], rotationY: 2.4, scale: 1.05 },
      { position: [44, -0.4, -34], rotationY: -0.75, scale: 1.2 },
      { position: [56, -0.4, 8], rotationY: 1.85, scale: 0.92 },
      { position: [-54, -0.4, 14], rotationY: -1.45, scale: 0.96 },
    ],
  },

  // Animated Creature slots
  { slotId: 'creature_lac_bird', glbFile: 'models/chim-lac.glb', parentZone: 'ben_trong_dong', targetHeight: 0.9, position: [5.4, 4.4, 4.4], rotationY: 0, behavior: 'winged-bird' },
  { slotId: 'creature_phoenix', glbFile: 'models/phuong-hoang-bay.glb', parentZone: 'hub', targetHeight: 1.45, position: [0, 6.2, 0], rotationY: 0, behavior: 'winged-bird' },
  { slotId: 'creature_qilin', glbFile: 'models/ky-lan-dong.glb', parentZone: 'ben_trong_dong', targetHeight: 1.4, position: [2.85, 0.22, 4.35], rotationY: 0.65, behavior: 'living-creature' },
  { slotId: 'creature_sacred_turtle', glbFile: 'models/rua-than-quy.glb', parentZone: 'ben_trong_dong', targetHeight: 0.88, position: [5.5, 0.1, 6.75], rotationY: -0.45, behavior: 'living-creature' },
];

export interface HydratedAssetHooks {
  onMixersCreated?: (mixers: THREE.AnimationMixer[]) => void;
  onLoadedRoots?: (roots: THREE.Object3D[]) => void;
  onFoliageGlbLoaded?: (object: THREE.Object3D, slotId: string) => void;
  onSlowSpinGlbLoaded?: (object: THREE.Object3D, slotId: string) => void;
  onAudioReactiveGlbLoaded?: (object: THREE.Object3D, slotId: string) => void;
  onCreatureGlbLoaded?: (
    slotId: string,
    scene: THREE.Group,
    animations: THREE.AnimationClip[],
    targetHeight: number,
  ) => void;
  onBirdGlbLoaded?: (
    slotId: string,
    scene: THREE.Group,
    animations: THREE.AnimationClip[],
    targetHeight: number,
  ) => void;
}

/**
 * Attempts to hydrate registered manifest slots from assetBaseUrl.
 * Mounts every loaded GLB directly into its exact variant container via `slotMountMap`
 * so switching variants never causes overlapping geometry, and wires all behavior animations.
 * Silently skips any missing/404 asset so procedural meshes remain intact.
 */
export async function hydrateAssetManifestSlots(
  assetBaseUrl: string | undefined,
  fallbackParentRoot: THREE.Group,
  slotMountMap: Record<string, SlotMountTarget>,
  hooks: HydratedAssetHooks,
  isCancelled: () => boolean,
): Promise<void> {
  if (!assetBaseUrl || !assetBaseUrl.trim()) return;

  const createdMixers: THREE.AnimationMixer[] = [];
  const mountedRoots: THREE.Object3D[] = [];

  await Promise.all(
    ASSET_SLOT_MANIFEST.map(async (slot) => {
      const loaded = await loadSafeGlb(assetBaseUrl, slot.glbFile);
      if (!loaded) return;
      if (isCancelled()) {
        disposeGlbObject(loaded.scene);
        return;
      }

      enhanceGlbMaterials(loaded.scene, 1.25);

      if (slot.behavior === 'winged-bird' && hooks.onBirdGlbLoaded) {
        hooks.onBirdGlbLoaded(slot.slotId, loaded.scene, loaded.animations, slot.targetHeight);
        return;
      }

      if (slot.behavior === 'living-creature' && hooks.onCreatureGlbLoaded) {
        hooks.onCreatureGlbLoaded(slot.slotId, loaded.scene, loaded.animations, slot.targetHeight);
        return;
      }

      const mountTarget = slotMountMap[slot.slotId];
      const container = mountTarget?.container ?? fallbackParentRoot;
      const placeholder = mountTarget?.placeholder ?? slot.placeholderGroup;

      const placements: AssetInstanceTransform[] =
        slot.instances && slot.instances.length > 0
          ? slot.instances
          : [
              {
                position: mountTarget?.localPosition ?? slot.position,
                rotationY: mountTarget?.localRotationY ?? slot.rotationY,
                scale: 1,
              },
            ];

      placements.forEach((inst, idx) => {
        const instanceScene = idx === 0 ? loaded.scene : loaded.scene.clone(true);
        const wrapper = new THREE.Group();
        wrapper.name = `glb_${slot.slotId}_${idx}`;

        const scaledHeight = slot.targetHeight * (inst.scale ?? 1);
        fitAndGroundObject(instanceScene, scaledHeight, 0);
        wrapper.add(instanceScene);
        wrapper.position.set(inst.position[0], inst.position[1], inst.position[2]);
        wrapper.rotation.y = inst.rotationY;

        container.add(wrapper);
        mountedRoots.push(wrapper);

        // Wire behavior-specific animations on the mounted wrapper
        if (slot.behavior === 'foliage-sway') {
          hooks.onFoliageGlbLoaded?.(wrapper, slot.slotId);
        } else if (slot.behavior === 'slow-spin') {
          hooks.onSlowSpinGlbLoaded?.(wrapper, slot.slotId);
        } else if (slot.behavior === 'audio-reactive') {
          hooks.onAudioReactiveGlbLoaded?.(wrapper, slot.slotId);
        }

        if (loaded.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(instanceScene);
          const action = mixer.clipAction(loaded.animations[0]);
          action.play();
          createdMixers.push(mixer);
        }
      });

      if (placeholder) {
        placeholder.visible = false;
      }
    }),
  );

  if (isCancelled()) {
    mountedRoots.forEach((root) => disposeGlbObject(root));
    createdMixers.forEach((m) => m.stopAllAction());
    return;
  }

  if (mountedRoots.length > 0) {
    hooks.onLoadedRoots?.(mountedRoots);
  }
  if (createdMixers.length > 0) {
    hooks.onMixersCreated?.(createdMixers);
  }
}
