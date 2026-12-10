import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export interface SafeGlbResult {
  scene: THREE.Group;
  bounds: THREE.Box3;
  animations: THREE.AnimationClip[];
}

/**
 * Safely computes mesh bounds using BufferAttribute .getX/.getY/.getZ
 * (never accessing raw .array directly to stay safe with interleaved buffers).
 */
export function computeSafeObjectBounds(root: THREE.Object3D): THREE.Box3 {
  const bounds = new THREE.Box3();
  const vertex = new THREE.Vector3();

  root.updateMatrixWorld(true);
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const positionAttr = child.geometry?.getAttribute('position');
    if (!positionAttr) return;

    const skinnedMesh =
      child instanceof THREE.SkinnedMesh && child.skeleton ? child : null;
    if (skinnedMesh) {
      skinnedMesh.skeleton.update();
      skinnedMesh.frustumCulled = false;
    }

    for (let i = 0; i < positionAttr.count; i += 1) {
      if (skinnedMesh) {
        skinnedMesh.getVertexPosition(i, vertex);
      } else {
        vertex.set(positionAttr.getX(i), positionAttr.getY(i), positionAttr.getZ(i));
      }
      vertex.applyMatrix4(child.matrixWorld);
      bounds.expandByPoint(vertex);
    }
  });

  return bounds;
}

/**
 * Scales a loaded GLB to targetHeight and places its bottom flush with floorY.
 */
export function fitAndGroundObject(
  object: THREE.Object3D,
  targetHeight: number,
  floorY = 0,
): void {
  const initialBounds = computeSafeObjectBounds(object);
  if (initialBounds.isEmpty()) return;

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  initialBounds.getSize(size);
  initialBounds.getCenter(center);

  if (size.y > 0.001 && targetHeight > 0) {
    const scaleFactor = targetHeight / size.y;
    object.scale.multiplyScalar(scaleFactor);
  }

  const scaledBounds = computeSafeObjectBounds(object);
  scaledBounds.getCenter(center);
  object.position.x -= center.x;
  object.position.z -= center.z;
  object.position.y += floorY - scaledBounds.min.y;
}

/**
 * Enhances PBR material response for studio/sky IBL lighting on loaded GLB models.
 */
export function enhanceGlbMaterials(root: THREE.Object3D, envMapIntensity = 1.25): void {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.castShadow = true;
    child.receiveShadow = true;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    for (let i = 0; i < mats.length; i += 1) {
      const mat = mats[i];
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.envMapIntensity = Math.max(mat.envMapIntensity ?? 1, envMapIntensity);
        mat.needsUpdate = true;
      }
    }
  });
}

/**
 * Recursively disposes geometries, materials, and attached textures of a loaded GLB subtree.
 */
export function disposeGlbObject(root: THREE.Object3D): void {
  const disposedTextures = new Set<THREE.Texture>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedGeos = new Set<THREE.BufferGeometry>();

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line)) {
      return;
    }
    if (obj.geometry && !disposedGeos.has(obj.geometry)) {
      obj.geometry.dispose();
      disposedGeos.add(obj.geometry);
    }
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (let i = 0; i < mats.length; i += 1) {
      const mat = mats[i];
      if (!mat || disposedMaterials.has(mat)) continue;
      for (const value of Object.values(mat)) {
        if (value && typeof value === 'object' && 'isTexture' in value) {
          const tex = value as THREE.Texture;
          if (!disposedTextures.has(tex)) {
            tex.dispose();
            disposedTextures.add(tex);
          }
        }
      }
      mat.dispose();
      disposedMaterials.add(mat);
    }
  });
}

/**
 * Loads an optional GLB asset from assetBaseUrl with MeshoptDecoder and optional DRACOLoader.
 * Returns null silently when assetBaseUrl is omitted or when the asset fails/404s,
 * allowing procedural 3D diorama meshes to render cleanly without runtime errors.
 */
export async function loadSafeGlb(
  assetBaseUrl: string | undefined,
  relativePath: string,
): Promise<SafeGlbResult | null> {
  if (!assetBaseUrl || !assetBaseUrl.trim()) {
    return null;
  }

  const normalizedBase = assetBaseUrl.replace(/\/+$/, '');
  const normalizedPath = relativePath.replace(/^\/+/, '');
  const dedupedPath =
    normalizedBase.endsWith('/models') && normalizedPath.startsWith('models/')
      ? normalizedPath.slice('models/'.length)
      : normalizedPath;
  const url = `${normalizedBase}/${dedupedPath}`;

  const loader = new GLTFLoader();
  try {
    loader.setMeshoptDecoder(MeshoptDecoder);
  } catch {
    // Meshopt optional fallback
  }

  let dracoLoader: DRACOLoader | null = null;
  try {
    dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(`${normalizedBase}/draco/`);
    loader.setDRACOLoader(dracoLoader);
  } catch {
    dracoLoader = null;
  }

  try {
    const gltf = await loader.loadAsync(url);
    const group = gltf.scene;
    group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    const bounds = computeSafeObjectBounds(group);
    dracoLoader?.dispose();
    return {
      scene: group,
      bounds,
      animations: gltf.animations ?? [],
    };
  } catch {
    dracoLoader?.dispose();
    return null;
  }
}

/**
 * Loads an optional equirectangular skybox image (.webp / .jpg) if assetBaseUrl is provided.
 * Returns null silently on 404 or when running standalone so procedural 360° skies take over.
 */
export function loadOptionalSkyTexture(
  assetBaseUrl: string | undefined,
  relativeSkyFile: string | undefined,
): Promise<THREE.Texture | null> {
  if (!assetBaseUrl || !assetBaseUrl.trim() || !relativeSkyFile) {
    return Promise.resolve(null);
  }

  const normalizedBase = assetBaseUrl.replace(/\/+$/, '');
  const normalizedPath = relativeSkyFile.replace(/^\/+/, '');
  const url = `${normalizedBase}/${normalizedPath}`;

  return new Promise((resolve) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.mapping = THREE.EquirectangularReflectionMapping;
        resolve(tex);
      },
      undefined,
      () => resolve(null),
    );
  });
}
