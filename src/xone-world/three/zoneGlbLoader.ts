import * as THREE from 'three';
import { computeSafeObjectBounds, loadSafeGlb } from './loadSafeGlb';
import type { ProceduralDioramaHandles } from './proceduralProps';

export interface LoadedZoneGlbHandles {
  roots: THREE.Object3D[];
  aiCrystalRoot: THREE.Group | null;
  dongSonRoot: THREE.Group | null;
  lacBirdsRoot: THREE.Group | null;
}

interface MountOptions {
  parent: THREE.Object3D;
  targetHeight: number;
  position: [number, number, number];
  rotationY?: number;
  placeholderToHide?: THREE.Object3D;
  emissiveBoost?: number;
}

/**
 * Scales a loaded GLB uniformly to targetHeight, centers X/Z at local origin,
 * places bottom (min.y) flush with y = 0 inside a positioned wrapper Group, and
 * enhances PBR material response for dark-stage studio lighting.
 */
function normalizeAndMountGlb(source: THREE.Group, opts: MountOptions): THREE.Group {
  const wrapper = new THREE.Group();
  wrapper.position.set(opts.position[0], opts.position[1], opts.position[2]);
  if (typeof opts.rotationY === 'number') {
    wrapper.rotation.y = opts.rotationY;
  }

  source.updateMatrixWorld(true);
  const initialBounds = computeSafeObjectBounds(source);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  initialBounds.getSize(size);
  initialBounds.getCenter(center);

  const safeHeight = Math.max(0.05, size.y);
  const uniformScale = opts.targetHeight / safeHeight;
  source.scale.setScalar(uniformScale);
  source.position.set(
    -center.x * uniformScale,
    -initialBounds.min.y * uniformScale,
    -center.z * uniformScale,
  );

  source.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.castShadow = true;
    child.receiveShadow = true;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    mats.forEach((mat) => {
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.envMapIntensity = 1.25;
        if (typeof opts.emissiveBoost === 'number' && mat.emissive) {
          mat.emissiveIntensity = Math.max(mat.emissiveIntensity, opts.emissiveBoost);
        }
        mat.needsUpdate = true;
      }
    });
  });

  wrapper.add(source);
  opts.parent.add(wrapper);

  if (opts.placeholderToHide) {
    opts.placeholderToHide.visible = false;
  }

  return wrapper;
}

export function disposeObjectSubtree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.geometry?.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!m) return;
      for (const val of Object.values(m)) {
        if (val && typeof val === 'object' && 'isTexture' in val) {
          (val as THREE.Texture).dispose();
        }
      }
      m.dispose();
    });
  });
}

export async function loadAllZoneGlbs(
  assetBaseUrl: string | undefined,
  handles: ProceduralDioramaHandles,
  isDisposed: () => boolean,
): Promise<LoadedZoneGlbHandles> {
  const result: LoadedZoneGlbHandles = {
    roots: [],
    aiCrystalRoot: null,
    dongSonRoot: null,
    lacBirdsRoot: null,
  };

  if (!assetBaseUrl || !assetBaseUrl.trim()) {
    return result;
  }

  const jobs: Array<{
    file: string;
    mount: (scene: THREE.Group) => void;
  }> = [
    {
      file: 'xone-podium.glb',
      mount: (scene) => {
        const w = normalizeAndMountGlb(scene, {
          parent: handles.hubGroup,
          targetHeight: 0.42,
          position: [0, 0.34, 0],
        });
        result.roots.push(w);
      },
    },
    {
      file: 'xone-neon-sign.glb',
      mount: (scene) => {
        const w = normalizeAndMountGlb(scene, {
          parent: handles.hubGroup,
          targetHeight: 1.55,
          position: [0, 1.85, -1.65],
          placeholderToHide: handles.hubEmblem,
          emissiveBoost: 1.25,
        });
        result.roots.push(w);
      },
    },
    {
      file: 'cafe-set.glb',
      mount: (scene) => {
        const w = normalizeAndMountGlb(scene, {
          parent: handles.b2bGroup,
          targetHeight: 1.38,
          position: [0, 0.24, 0.18],
          placeholderToHide: handles.b2bFurniturePlaceholder,
        });
        result.roots.push(w);
      },
    },
    {
      file: 'coffee-tree.glb',
      mount: (scene) => {
        const w = normalizeAndMountGlb(scene, {
          parent: handles.b2bGroup,
          targetHeight: 1.05,
          position: [-1.52, 0.24, 1.18],
        });
        result.roots.push(w);
      },
    },
    {
      file: 'world-tree.glb',
      mount: (scene) => {
        const w = normalizeAndMountGlb(scene, {
          parent: handles.b2bGroup,
          targetHeight: 1.72,
          position: [1.85, 0.24, 1.08],
        });
        result.roots.push(w);
      },
    },
    {
      file: 'dj-studio-booth.glb',
      mount: (scene) => {
        const w = normalizeAndMountGlb(scene, {
          parent: handles.studioGroup,
          targetHeight: 1.16,
          position: [0, 0.24, 0.42],
          placeholderToHide: handles.studioDeskPlaceholder,
        });
        result.roots.push(w);
      },
    },
    {
      file: 'ai-crystal.glb',
      mount: (scene) => {
        const w = normalizeAndMountGlb(scene, {
          parent: handles.aiGroup,
          targetHeight: 1.95,
          position: [0, 0.86, 0],
          placeholderToHide: handles.aiPrismCore,
        });
        result.aiCrystalRoot = w;
        result.roots.push(w);
      },
    },
    {
      file: 'trong-dong.glb',
      mount: (scene) => {
        const w = normalizeAndMountGlb(scene, {
          parent: handles.heritageGroup,
          targetHeight: 1.35,
          position: [-0.35, 0.49, 0.25],
          placeholderToHide: handles.heritageDrumPlaceholder,
        });
        result.dongSonRoot = w;
        result.roots.push(w);
      },
    },
    {
      file: 'nha-san.glb',
      mount: (scene) => {
        const w = normalizeAndMountGlb(scene, {
          parent: handles.heritageGroup,
          targetHeight: 2.05,
          position: [1.34, 0.24, -1.06],
          rotationY: -0.58,
          placeholderToHide: handles.heritageHousePlaceholder,
        });
        result.roots.push(w);
      },
    },
    {
      file: 'tre-lang.glb',
      mount: (scene) => {
        const w = normalizeAndMountGlb(scene, {
          parent: handles.heritageGroup,
          targetHeight: 2.55,
          position: [-1.7, 0.22, -1.12],
          rotationY: 0.4,
          placeholderToHide: handles.heritageBambooPlaceholder,
        });
        result.roots.push(w);
      },
    },
    {
      file: 'chim-lac.glb',
      mount: (scene) => {
        // Stand 2 crane statues gracefully on the Heritage terrace flanking the Dong Son drum,
        // while keeping golden circling birds overhead in the sky.
        [
          { pos: [-1.52, 0.24, 1.38] as [number, number, number], rotY: 0.65, h: 0.92 },
          { pos: [1.85, 0.24, 0.72] as [number, number, number], rotY: -0.85, h: 0.82 },
        ].forEach((cfg) => {
          const clone = scene.clone(true);
          const w = normalizeAndMountGlb(clone, {
            parent: handles.heritageGroup,
            targetHeight: cfg.h,
            position: cfg.pos,
            rotationY: cfg.rotY,
          });
          result.roots.push(w);
        });
      },
    },
  ];

  const loadedList = await Promise.all(
    jobs.map(async (job) => {
      const glb = await loadSafeGlb(assetBaseUrl, job.file);
      return { job, glb };
    }),
  );

  if (isDisposed()) {
    loadedList.forEach(({ glb }) => {
      if (glb) disposeObjectSubtree(glb.scene);
    });
    return result;
  }

  loadedList.forEach(({ job, glb }) => {
    if (glb) job.mount(glb.scene);
  });

  return result;
}
