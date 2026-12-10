import * as THREE from 'three';
import type { ZoneId } from '../core/types';
import { fitAndGroundObject, loadSafeGlb } from './loadSafeGlb';

export type AssetSlotBehavior =
  | 'static'
  | 'foliage-sway'
  | 'winged-bird'
  | 'living-creature'
  | 'audio-reactive'
  | 'slow-spin';

export interface AssetSlotEntry {
  slotId: string;
  glbFile: string;
  parentZone: ZoneId;
  targetHeight: number;
  position: [number, number, number];
  rotationY: number;
  behavior: AssetSlotBehavior;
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
 */
export const ASSET_SLOT_MANIFEST: AssetSlotEntry[] = [
  // Hub slots
  { slotId: 'hub_podium', glbFile: 'models/xone-podium.glb', parentZone: 'hub', targetHeight: 0.75, position: [0, 0, 0], rotationY: 0, behavior: 'static' },
  { slotId: 'hub_x_gate', glbFile: 'models/xone-x-gate.glb', parentZone: 'hub', targetHeight: 4.2, position: [0, 0.52, -0.6], rotationY: 0, behavior: 'audio-reactive' },
  { slotId: 'hub_neon_sign', glbFile: 'models/xone-neon-sign.glb', parentZone: 'hub', targetHeight: 1.4, position: [0, 3.6, -0.6], rotationY: 0, behavior: 'audio-reactive' },
  { slotId: 'hub_music_neon', glbFile: 'models/xone-music-neon.glb', parentZone: 'hub', targetHeight: 2.2, position: [0, 1.8, -0.2], rotationY: 0, behavior: 'audio-reactive' },
  { slotId: 'hub_logo_drone', glbFile: 'models/xone-logo-drone.glb', parentZone: 'hub', targetHeight: 1.1, position: [1.8, 3.4, 1.1], rotationY: 0.4, behavior: 'slow-spin' },
  { slotId: 'hub_vinyl_turntable', glbFile: 'models/vinyl-turntable.glb', parentZone: 'hub', targetHeight: 0.85, position: [0, 0.56, 0.65], rotationY: 0.15, behavior: 'slow-spin' },
  { slotId: 'hub_lotus_pedestal', glbFile: 'models/dai-hoa-sen.glb', parentZone: 'hub', targetHeight: 1.6, position: [0, 0.45, 0], rotationY: 0, behavior: 'slow-spin' },

  // B2B slots
  { slotId: 'b2b_arch', glbFile: 'models/art-deco-arch.glb', parentZone: 'b2b_spaces', targetHeight: 3.4, position: [-5.8, 0.18, -4.6], rotationY: 0.65, behavior: 'static' },
  { slotId: 'b2b_cafe_set', glbFile: 'models/cafe-set.glb', parentZone: 'b2b_spaces', targetHeight: 1.15, position: [-5.6, 0.28, -4.4], rotationY: 0.65, behavior: 'static' },
  { slotId: 'b2b_grand_piano', glbFile: 'models/grand-piano.glb', parentZone: 'b2b_spaces', targetHeight: 1.45, position: [-5.7, 0.28, -4.5], rotationY: 0.85, behavior: 'static' },
  { slotId: 'b2b_coffee_tree', glbFile: 'models/coffee-tree.glb', parentZone: 'b2b_spaces', targetHeight: 2.3, position: [-7.8, 0.12, -5.6], rotationY: 0.2, behavior: 'foliage-sway' },
  { slotId: 'b2b_world_tree', glbFile: 'models/world-tree.glb', parentZone: 'b2b_spaces', targetHeight: 3.1, position: [-8.3, 0.1, -3.1], rotationY: 1.1, behavior: 'foliage-sway' },
  { slotId: 'b2b_monstera', glbFile: 'models/monstera.glb', parentZone: 'b2b_spaces', targetHeight: 1.05, position: [-4.1, 0.18, -5.9], rotationY: 0.4, behavior: 'foliage-sway' },
  { slotId: 'b2b_hydrangea', glbFile: 'models/hydrangea.glb', parentZone: 'b2b_spaces', targetHeight: 0.72, position: [-3.9, 0.16, -3.5], rotationY: 0.9, behavior: 'foliage-sway' },
  { slotId: 'b2b_tulip_gold', glbFile: 'models/tulip-gold.glb', parentZone: 'b2b_spaces', targetHeight: 0.62, position: [-6.9, 0.16, -2.8], rotationY: 0.3, behavior: 'foliage-sway' },

  // Audio Studio slots
  { slotId: 'studio_dj_booth', glbFile: 'models/dj-studio-booth.glb', parentZone: 'audio_studio', targetHeight: 1.5, position: [5.8, 0.22, -4.5], rotationY: -0.65, behavior: 'audio-reactive' },
  { slotId: 'studio_concert_speakers', glbFile: 'models/concert-speakers.glb', parentZone: 'audio_studio', targetHeight: 2.3, position: [5.8, 0.22, -4.5], rotationY: -0.65, behavior: 'audio-reactive' },

  // AI Market slots
  { slotId: 'ai_crystal', glbFile: 'models/ai-crystal.glb', parentZone: 'ai_market', targetHeight: 2.6, position: [-5.8, 0.45, 4.6], rotationY: 0, behavior: 'slow-spin' },
  { slotId: 'ai_lotus_base', glbFile: 'models/dai-hoa-sen.glb', parentZone: 'ai_market', targetHeight: 0.95, position: [-5.8, 0.15, 4.6], rotationY: 0.4, behavior: 'static' },

  // Heritage & Bay slots
  { slotId: 'heritage_bamboo_arch', glbFile: 'models/cong-vom-tre.glb', parentZone: 'ben_trong_dong', targetHeight: 3.4, position: [3.3, 0.18, 2.7], rotationY: -0.72, behavior: 'foliage-sway' },
  { slotId: 'heritage_dong_son_drum', glbFile: 'models/trong-dong.glb', parentZone: 'ben_trong_dong', targetHeight: 1.65, position: [5.2, 0.46, 4.5], rotationY: 0, behavior: 'slow-spin' },
  { slotId: 'heritage_stilt_house', glbFile: 'models/nha-san.glb', parentZone: 'ben_trong_dong', targetHeight: 2.9, position: [7.1, 0.24, 3.1], rotationY: -0.75, behavior: 'static' },
  { slotId: 'heritage_pavilion', glbFile: 'models/nha-hoi-cha.glb', parentZone: 'ben_trong_dong', targetHeight: 2.6, position: [7.5, 0.22, 5.7], rotationY: -1.2, behavior: 'static' },
  { slotId: 'heritage_pier', glbFile: 'models/ben-thuyen.glb', parentZone: 'ben_trong_dong', targetHeight: 1.1, position: [6.4, -0.1, 8.2], rotationY: -0.45, behavior: 'static' },
  { slotId: 'heritage_beacon', glbFile: 'models/dai-lua-hieu.glb', parentZone: 'ben_trong_dong', targetHeight: 2.2, position: [3.1, 0.18, 6.8], rotationY: 0.3, behavior: 'audio-reactive' },
  { slotId: 'heritage_bamboo_grove', glbFile: 'models/tre-lang.glb', parentZone: 'ben_trong_dong', targetHeight: 3.2, position: [8.3, 0.12, 4.2], rotationY: 0.15, behavior: 'foliage-sway' },
  { slotId: 'heritage_apricot_tree', glbFile: 'models/mai-vang.glb', parentZone: 'ben_trong_dong', targetHeight: 2.4, position: [4.2, 0.2, 6.2], rotationY: 0.8, behavior: 'foliage-sway' },
  { slotId: 'bay_boulder', glbFile: 'models/da-tang.glb', parentZone: 'ben_trong_dong', targetHeight: 1.5, position: [9.4, -0.2, 6.6], rotationY: 0.5, behavior: 'static' },
  { slotId: 'bay_karst_peak', glbFile: 'models/nui-karst.glb', parentZone: 'hub', targetHeight: 16.0, position: [-28, -0.5, -34], rotationY: 0.2, behavior: 'static' },

  // Animated Creature slots
  { slotId: 'creature_lac_bird', glbFile: 'models/chim-lac.glb', parentZone: 'ben_trong_dong', targetHeight: 0.85, position: [5.4, 4.4, 4.4], rotationY: 0, behavior: 'winged-bird' },
  { slotId: 'creature_phoenix', glbFile: 'models/phuong-hoang-bay.glb', parentZone: 'hub', targetHeight: 1.25, position: [0, 6.4, 0], rotationY: 0, behavior: 'winged-bird' },
  { slotId: 'creature_qilin', glbFile: 'models/ky-lan-dong.glb', parentZone: 'ben_trong_dong', targetHeight: 1.35, position: [3.6, 0.22, 4.8], rotationY: -0.65, behavior: 'living-creature' },
  { slotId: 'creature_sacred_turtle', glbFile: 'models/rua-than-quy.glb', parentZone: 'ben_trong_dong', targetHeight: 0.72, position: [5.4, 0.08, 7.1], rotationY: -0.35, behavior: 'living-creature' },
];

export interface HydratedAssetHooks {
  onMixersCreated?: (mixers: THREE.AnimationMixer[]) => void;
  onCreatureGlbLoaded?: (slotId: string, scene: THREE.Group, animations: THREE.AnimationClip[]) => void;
  onBirdGlbLoaded?: (slotId: string, scene: THREE.Group, animations: THREE.AnimationClip[]) => void;
}

/**
 * Attempts to hydrate registered manifest slots from assetBaseUrl.
 * Silently skips any missing/404 asset so procedural meshes remain intact.
 */
export async function hydrateAssetManifestSlots(
  assetBaseUrl: string | undefined,
  parentRoot: THREE.Group,
  placeholderMap: Partial<Record<string, THREE.Object3D>>,
  hooks: HydratedAssetHooks,
  isCancelled: () => boolean,
): Promise<void> {
  if (!assetBaseUrl || !assetBaseUrl.trim()) return;

  const createdMixers: THREE.AnimationMixer[] = [];

  await Promise.all(
    ASSET_SLOT_MANIFEST.map(async (slot) => {
      const loaded = await loadSafeGlb(assetBaseUrl, slot.glbFile);
      if (!loaded || isCancelled()) return;

      if (slot.behavior === 'winged-bird' && hooks.onBirdGlbLoaded) {
        hooks.onBirdGlbLoaded(slot.slotId, loaded.scene, loaded.animations);
        return;
      }

      if (slot.behavior === 'living-creature' && hooks.onCreatureGlbLoaded) {
        hooks.onCreatureGlbLoaded(slot.slotId, loaded.scene, loaded.animations);
        return;
      }

      const [px, py, pz] = slot.position;
      fitAndGroundObject(loaded.scene, slot.targetHeight, 0);
      loaded.scene.position.set(px, py, pz);
      loaded.scene.rotation.y = slot.rotationY;

      const placeholder = placeholderMap[slot.slotId] ?? slot.placeholderGroup;
      if (placeholder) {
        placeholder.visible = false;
      }

      parentRoot.add(loaded.scene);

      if (loaded.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(loaded.scene);
        const action = mixer.clipAction(loaded.animations[0]);
        action.play();
        createdMixers.push(mixer);
      }
    }),
  );

  if (!isCancelled() && createdMixers.length > 0) {
    hooks.onMixersCreated?.(createdMixers);
  }
}
