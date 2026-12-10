import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type {
  B2bIndustrySlug,
  CameraAnglePresetId,
  PerfMode,
  ProjectedZonePin,
  SceneInteractionToast,
  ShowcaseAudioBridge,
  TimeOfDaySlot,
  WorldCustomizationState,
  ZoneId,
} from '../core/types';
import {
  DEFAULT_WORLD_CUSTOMIZATION,
  SKY_PRESET_MAP,
  mapIndustryToB2bVariant,
  mapTimeOfDayToSkyPreset,
} from '../core/worldPresets';
import { B2B_SPACE_MAP } from '../core/xoneCatalog';
import { hydrateAssetManifestSlots } from './assetManifest';
import { FireworksSystem } from './fireworksSystem';
import { FoliageWindSystem } from './foliageWindSystem';
import { LivingCreaturesSystem } from './livingCreaturesSystem';
import { disposeGlbObject } from './loadSafeGlb';
import {
  applySpaceThemeToIsland,
  buildProceduralDiorama,
  type ProceduralDioramaHandles,
  type SlotMountTarget,
} from './proceduralProps';
import { SkyWaterSystem } from './skyWaterSystem';
import { WingedBirdSystem } from './wingedBirdSystem';

export interface DioramaEngineOptions {
  container: HTMLElement;
  audioBridge: ShowcaseAudioBridge;
  assetBaseUrl?: string;
  initialZone?: ZoneId;
  initialCustomization?: WorldCustomizationState;
  onZoneSelect?: (zone: ZoneId) => void;
  onZoneHover?: (zone: ZoneId | null) => void;
  onPinsProjected?: (pins: ProjectedZonePin[]) => void;
  onInteractionToast?: (toast: SceneInteractionToast) => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

interface CameraPreset {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

/**
 * Carefully framed front-facing camera presets for every zone.
 * Notice B2B Pavilion & Audio Studio face south-front so cameras approach from open front,
 * NEVER behind an acoustic wall or speaker back!
 */
const ZONE_CAMERA_PRESETS: Record<ZoneId, CameraPreset> = {
  hub: {
    position: new THREE.Vector3(0.4, 7.8, 20.6),
    target: new THREE.Vector3(0, 1.85, 0),
  },
  b2b_spaces: {
    position: new THREE.Vector3(-1.2, 4.9, 2.2),
    target: new THREE.Vector3(-5.6, 1.45, -4.4),
  },
  audio_studio: {
    position: new THREE.Vector3(1.2, 4.7, 2.2),
    target: new THREE.Vector3(5.6, 1.35, -4.4),
  },
  ai_market: {
    position: new THREE.Vector3(-11.8, 5.4, 10.6),
    target: new THREE.Vector3(-5.6, 1.85, 4.4),
  },
  ben_trong_dong: {
    position: new THREE.Vector3(11.8, 5.6, 12.0),
    target: new THREE.Vector3(5.6, 1.45, 4.4),
  },
};

const ANGLE_CAMERA_PRESETS: Record<CameraAnglePresetId, CameraPreset> = {
  flycam_overview: {
    position: new THREE.Vector3(0.4, 14.5, 22.8),
    target: new THREE.Vector3(0, 1.2, 0),
  },
  heroic_low: {
    position: new THREE.Vector3(-9.5, 2.4, 16.5),
    target: new THREE.Vector3(0.5, 2.6, -1.0),
  },
  water_skim: {
    position: new THREE.Vector3(13.8, 1.35, 13.8),
    target: new THREE.Vector3(3.2, 1.1, 2.8),
  },
  island_walk: {
    position: new THREE.Vector3(-1.4, 2.1, 6.2),
    target: new THREE.Vector3(2.8, 1.65, -1.2),
  },
};

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

// Reusable scratch objects (zero per-frame GC allocation)
const _projVec = new THREE.Vector3();
const _targetFogColor = new THREE.Color('#251a30');
const _targetSunColor = new THREE.Color('#ffbe6b');
const _targetHemiSky = new THREE.Color('#fda468');
const _targetHemiGround = new THREE.Color('#10222f');
const _targetRimColor = new THREE.Color('#10b981');
const _targetB2bColor = new THREE.Color('#f59e0b');
const _currentB2bColor = new THREE.Color('#f59e0b');
const _cycleSunTint = new THREE.Color();
const _cycleHemiTint = new THREE.Color();
const _dayColor = new THREE.Color('#fff5e0');
const _sunsetColor = new THREE.Color('#ff9d52');
const _nightColor = new THREE.Color('#6ee7b7');

export class DioramaEngine {
  private container: HTMLElement;
  private audioBridge: ShowcaseAudioBridge;
  private onZoneSelect?: (zone: ZoneId) => void;
  private onZoneHover?: (zone: ZoneId | null) => void;
  private onPinsProjected?: (pins: ProjectedZonePin[]) => void;
  private onInteractionToast?: (toast: SceneInteractionToast) => void;

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  // Smart Post-Processing (GPU only & when bloomEnabled && !battery_saver)
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;

  // Dedicated living subsystems
  private skyWater: SkyWaterSystem;
  private windSystem: FoliageWindSystem;
  private fireworksSystem: FireworksSystem;
  private birdSystem: WingedBirdSystem;
  private creatureSystem: LivingCreaturesSystem;
  private handles: ProceduralDioramaHandles;
  private externalMixers: THREE.AnimationMixer[] = [];
  private loadedGlbRoots: THREE.Object3D[] = [];
  private slowSpinGlbs: Array<{
    obj: THREE.Object3D;
    baseY: number;
    speed: number;
    hoverAmp: number;
    phase: number;
  }> = [];
  private audioReactiveGlbs: Array<{
    obj: THREE.Object3D;
    baseScaleY: number;
    emissiveMats: Array<{ mat: THREE.MeshStandardMaterial; baseIntensity: number }>;
  }> = [];
  private dayNightPhase = 0;

  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private fog: THREE.FogExp2;

  private zoneRaycaster = new THREE.Raycaster();
  private interactiveRaycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2(-99, -99);
  private pointerDownPos = { x: 0, y: 0 };
  private lastRaycastMs = 0;

  private activeZone: ZoneId = 'hub';
  private hoveredZone: ZoneId | null = null;
  private perfMode: PerfMode = 'auto';
  private customization: WorldCustomizationState;
  private isRecordingMode = false;
  private isMastered = false;

  private targetSunIntensity = 2.15;
  private targetHemiIntensity = 0.92;
  private targetRimIntensity = 0.95;
  private targetFogDensity = 0.011;
  private targetEnvIntensity = 1.48;
  private targetExposure = 1.14;

  // Smooth cubic camera fly-to
  private flyActive = false;
  private flyProgress = 1;
  private flyDuration = 1.25;
  private flyStartPos = new THREE.Vector3();
  private flyEndPos = new THREE.Vector3();
  private flyStartTarget = new THREE.Vector3();
  private flyEndTarget = new THREE.Vector3();

  private clock = new THREE.Clock();
  private frameId = 0;
  private timeoutId = 0;
  private lastRenderMs = 0;
  private lastPinEmitMs = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver;
  private userDragging = false;
  private idleResumeTimer = 0;

  private handlePointerMoveBound: (e: PointerEvent) => void;
  private handlePointerDownBound: (e: PointerEvent) => void;
  private handlePointerUpBound: (e: PointerEvent) => void;
  private handleContextLostBound: (e: Event) => void;
  private handleContextRestoredBound: () => void;

  constructor(options: DioramaEngineOptions) {
    this.container = options.container;
    this.audioBridge = options.audioBridge;
    this.onZoneSelect = options.onZoneSelect;
    this.onZoneHover = options.onZoneHover;
    this.onPinsProjected = options.onPinsProjected;
    this.onInteractionToast = options.onInteractionToast;
    this.activeZone = options.initialZone ?? 'hub';
    this.customization = {
      ...DEFAULT_WORLD_CUSTOMIZATION,
      ...(options.initialCustomization ?? {}),
    };
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2('#251a30', 0.011);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 220);
    const initialPreset = ZONE_CAMERA_PRESETS[this.activeZone];
    this.camera.position.copy(initialPreset.position);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.applyPixelRatio();
    this.container.appendChild(this.renderer.domElement);

    // Optional GPU Bloom Composer (skipped cleanly on software WebGL)
    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.setSize(width, height);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.36, // strength
        0.45, // radius
        0.8,  // threshold
      );
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    }

    // 3-point warm/cool cinematic lighting rig
    this.hemiLight = new THREE.HemisphereLight(0xfda468, 0x10222f, 0.92);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffbe6b, 2.15);
    this.keyLight.position.set(-24, 11, -18);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.left = -16;
    this.keyLight.shadow.camera.right = 16;
    this.keyLight.shadow.camera.top = 16;
    this.keyLight.shadow.camera.bottom = -16;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x10b981, 0.95);
    this.rimLight.position.set(16, 10, 14);
    this.scene.add(this.rimLight);

    // Initialize living world subsystems
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.skyWater = new SkyWaterSystem(
      this.renderer,
      this.scene,
      maxAniso,
      this.isSoftwareGl,
      options.assetBaseUrl,
    );
    this.scene.add(this.skyWater.group);

    this.windSystem = new FoliageWindSystem();
    this.scene.add(this.windSystem.effectsGroup);

    this.fireworksSystem = new FireworksSystem();
    this.scene.add(this.fireworksSystem.group);

    this.handles = buildProceduralDiorama(maxAniso, this.isSoftwareGl, this.windSystem);
    this.scene.add(this.handles.islandGroup);

    this.birdSystem = new WingedBirdSystem();
    this.scene.add(this.birdSystem.group);

    this.creatureSystem = new LivingCreaturesSystem();
    this.scene.add(this.creatureSystem.group);

    // Plug-and-play optional GLB manifest hydration (silent fallback if absent)
    if (options.assetBaseUrl) {
      const mergedSlotMountMap: Record<string, SlotMountTarget> = {
        ...this.handles.slotMountMap,
        bay_karst_peak: {
          container: this.skyWater.karstGroup,
          placeholder: this.skyWater.karstProceduralGroup,
        },
      };

      void hydrateAssetManifestSlots(
        options.assetBaseUrl,
        this.handles.islandGroup,
        mergedSlotMountMap,
        {
          onMixersCreated: (mixers) => {
            this.externalMixers.push(...mixers);
          },
          onLoadedRoots: (roots) => {
            this.loadedGlbRoots.push(...roots);
          },
          onFoliageGlbLoaded: (obj) => {
            this.windSystem.registerSwayNode(obj, 0.055, 1.45);
          },
          onSlowSpinGlbLoaded: (obj, slotId) => {
            const shouldHover = slotId === 'ai_crystal' || slotId === 'hub_logo_drone';
            const speed =
              slotId === 'hub_vinyl_turntable'
                ? 0.95
                : slotId === 'heritage_dong_son_drum'
                  ? 0.24
                  : 0.52;
            this.slowSpinGlbs.push({
              obj,
              baseY: obj.position.y,
              speed,
              hoverAmp: shouldHover ? 0.1 : 0,
              phase: this.slowSpinGlbs.length * 1.1,
            });
          },
          onAudioReactiveGlbLoaded: (obj) => {
            const emissiveMats: Array<{ mat: THREE.MeshStandardMaterial; baseIntensity: number }> =
              [];
            obj.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                mats.forEach((m) => {
                  if (m instanceof THREE.MeshStandardMaterial) {
                    const hasEmissive =
                      m.emissive.r > 0.02 || m.emissive.g > 0.02 || m.emissive.b > 0.02;
                    if (hasEmissive || m.emissiveMap) {
                      emissiveMats.push({
                        mat: m,
                        baseIntensity: Math.max(0.35, m.emissiveIntensity || 0.55),
                      });
                    }
                  }
                });
              }
            });
            this.audioReactiveGlbs.push({
              obj,
              baseScaleY: obj.scale.y,
              emissiveMats,
            });
          },
          onBirdGlbLoaded: (slotId, glbScene, animations, targetHeight) => {
            this.birdSystem.attachRiggedGlb(
              slotId,
              glbScene,
              animations,
              targetHeight,
              this.handles.heritageGroup,
            );
          },
          onCreatureGlbLoaded: (slotId, glbScene, animations, targetHeight) => {
            this.creatureSystem.attachRiggedGlb(slotId, glbScene, animations, targetHeight);
          },
        },
        () => this.disposed,
      );
    }

    // OrbitControls with clamped polar angle & damping
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(initialPreset.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 6.5;
    this.controls.maxDistance = 36;
    this.controls.minPolarAngle = 0.2;
    this.controls.maxPolarAngle = Math.PI * 0.475;
    this.controls.autoRotate = !this.isSoftwareGl && this.customization.autoRotateEnabled;
    this.controls.autoRotateSpeed = 0.42;

    this.controls.addEventListener('start', () => {
      this.userDragging = true;
      this.flyActive = false;
      this.controls.autoRotate = false;
      window.clearTimeout(this.idleResumeTimer);
    });

    this.controls.addEventListener('end', () => {
      this.userDragging = false;
      window.clearTimeout(this.idleResumeTimer);
      this.idleResumeTimer = window.setTimeout(() => {
        if (
          !this.disposed &&
          !this.isSoftwareGl &&
          this.perfMode !== 'battery_saver' &&
          this.customization.autoRotateEnabled
        ) {
          this.controls.autoRotate = true;
        }
      }, 6500);
    });

    this.zoneRaycaster.layers.set(1);
    this.interactiveRaycaster.layers.set(2);

    this.handlePointerMoveBound = this.handlePointerMove.bind(this);
    this.handlePointerDownBound = this.handlePointerDown.bind(this);
    this.handlePointerUpBound = this.handlePointerUp.bind(this);
    this.handleContextLostBound = (e: Event) => {
      e.preventDefault();
      options.onContextLost?.();
    };
    this.handleContextRestoredBound = () => {
      options.onContextRestored?.();
    };

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.handlePointerMoveBound);
    dom.addEventListener('pointerdown', this.handlePointerDownBound);
    dom.addEventListener('pointerup', this.handlePointerUpBound);
    dom.addEventListener('webglcontextlost', this.handleContextLostBound);
    dom.addEventListener('webglcontextrestored', this.handleContextRestoredBound);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.applyCustomization(this.customization);
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.tick();
  }

  private applyPixelRatio(): void {
    const isMobile = window.innerWidth <= 640;
    if (this.isSoftwareGl || this.perfMode === 'battery_saver') {
      this.renderer.setPixelRatio(1);
      return;
    }
    const cap = this.perfMode === 'high' ? 2 : isMobile ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.applyPixelRatio();
    if (this.composer) {
      this.composer.setSize(width, height);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(width, height);
    }
  }

  private updatePointerNdc(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (this.userDragging) return;
    const now = performance.now();
    if (now - this.lastRaycastMs < 48) return;
    this.lastRaycastMs = now;

    this.updatePointerNdc(e);

    // Check creatures/birds hover first for pointer feedback
    this.interactiveRaycaster.setFromCamera(this.pointerNdc, this.camera);
    const creatureHits = this.interactiveRaycaster.intersectObjects(
      [...this.creatureSystem.clickTargets, ...this.birdSystem.clickTargets],
      false,
    );
    if (creatureHits.length > 0) {
      this.renderer.domElement.style.cursor = 'pointer';
      return;
    }

    this.zoneRaycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.zoneRaycaster.intersectObjects(this.handles.hitTargets, false);
    const nextHover = (hits[0]?.object?.userData?.zoneId as ZoneId | undefined) ?? null;

    if (nextHover !== this.hoveredZone) {
      this.hoveredZone = nextHover;
      this.onZoneHover?.(nextHover);
    }
    this.renderer.domElement.style.cursor = nextHover ? 'pointer' : 'grab';
  }

  private handlePointerDown(e: PointerEvent): void {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  }

  private handlePointerUp(e: PointerEvent): void {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    this.updatePointerNdc(e);

    // 1. Check Living Creatures & Winged Birds click interaction first
    this.interactiveRaycaster.setFromCamera(this.pointerNdc, this.camera);
    const livingHits = this.interactiveRaycaster.intersectObjects(
      [...this.creatureSystem.clickTargets, ...this.birdSystem.clickTargets],
      false,
    );
    if (livingHits.length > 0) {
      const hitObj = livingHits[0].object;
      const creatureId = hitObj.userData.creatureId as string | undefined;
      const birdId = hitObj.userData.birdId as string | undefined;
      if (creatureId) {
        const toast = this.creatureSystem.triggerCreatureInteraction(creatureId);
        if (toast) {
          this.audioBridge.playInteractionChime?.('creature');
          this.onInteractionToast?.(toast);
        }
        return;
      }
      if (birdId) {
        const toast = this.birdSystem.triggerInteraction(birdId);
        if (toast) {
          this.audioBridge.playInteractionChime?.('creature');
          this.onInteractionToast?.(toast);
        }
        return;
      }
    }

    // 2. Check 5 Zone Landmarks
    this.zoneRaycaster.setFromCamera(this.pointerNdc, this.camera);
    const zoneHits = this.zoneRaycaster.intersectObjects(this.handles.hitTargets, false);
    const clickedZone = zoneHits[0]?.object?.userData?.zoneId as ZoneId | undefined;
    if (clickedZone) {
      this.flyToZone(clickedZone);
      this.onZoneSelect?.(clickedZone);
      return;
    }

    // 3. Check Reflective Bay Water click -> ripple ring + Koi attraction
    const waterHits = this.interactiveRaycaster.intersectObject(this.skyWater.waterMesh, false);
    if (waterHits.length > 0 && waterHits[0].point.length() > 9.5) {
      const toast = this.creatureSystem.spawnWaterRipple(waterHits[0].point);
      this.audioBridge.playInteractionChime?.('water');
      this.onInteractionToast?.(toast);
    }
  }

  private startCameraFly(preset: CameraPreset, duration = 1.2): void {
    this.flyStartPos.copy(this.camera.position);
    this.flyEndPos.copy(preset.position);
    this.flyStartTarget.copy(this.controls.target);
    this.flyEndTarget.copy(preset.target);
    this.flyDuration = duration;
    this.flyProgress = 0;
    this.flyActive = true;
  }

  public flyToZone(zone: ZoneId): void {
    this.activeZone = zone;
    this.startCameraFly(ZONE_CAMERA_PRESETS[zone], 1.25);
  }

  public flyToCameraAngle(angleId: CameraAnglePresetId): void {
    this.startCameraFly(ANGLE_CAMERA_PRESETS[angleId], 1.35);
  }

  public resetOverview(): void {
    this.flyToZone('hub');
  }

  public triggerFireworksSalvo(count = 3): void {
    this.fireworksSystem.launchSalvo(count);
  }

  public applyCustomization(next: WorldCustomizationState): void {
    const prev = this.customization;
    this.customization = { ...next };

    // Sky Preset + Dynamic IBL + Lighting
    if (prev.skyPreset !== next.skyPreset || !this.skyWater) {
      this.skyWater.applySkyPreset(next.skyPreset);
    }
    const sky = SKY_PRESET_MAP[next.skyPreset] ?? SKY_PRESET_MAP.dong_son_sunset;
    _targetFogColor.set(sky.fogHex);
    _targetSunColor.set(sky.sunHex);
    _targetHemiSky.set(sky.hemiSkyHex);
    _targetHemiGround.set(sky.hemiGroundHex);
    _targetRimColor.set(sky.rimHex);
    const isHeritageBay = next.spaceTheme === 'heritage_bay';
    const isNightSky =
      next.skyPreset === 'xone_aurora_night' || next.skyPreset === 'sky_lantern_festival';
    this.targetSunIntensity = sky.sunIntensity * (isHeritageBay ? 1.1 : 1.0);
    this.targetHemiIntensity = sky.hemiIntensity * (isHeritageBay ? 1.1 : 1.0);
    this.targetRimIntensity = sky.rimIntensity * (isHeritageBay ? 1.22 : 1.0);
    this.targetFogDensity = sky.fogDensity;
    this.targetEnvIntensity = isHeritageBay
      ? isNightSky
        ? 1.42
        : 1.58
      : next.spaceTheme === 'night_mirror'
        ? 1.32
        : next.spaceTheme === 'tropical_garden'
          ? 1.25
          : 1.16;
    this.targetExposure = isHeritageBay ? (isNightSky ? 1.12 : 1.16) : 1.08;
    this.keyLight.position.set(sky.sunDirection[0], sky.sunDirection[1], sky.sunDirection[2]);
    this.windSystem.setShowSkyLanterns(sky.showSkyLanterns);
    this.fireworksSystem.setSkyPreset(next.skyPreset);

    // Weather, Wind Direction, Wave Speed & Wave Amplitude
    this.windSystem.setWeatherMode(next.weatherMode);
    this.windSystem.setWindStrength(next.windStrength);
    this.windSystem.setWindDirectionDeg(next.windDirectionDeg);
    this.skyWater.setWindDirectionDeg(next.windDirectionDeg);
    this.skyWater.setWaveSpeed(next.waveSpeed);
    this.skyWater.setWaveAmplitude(next.waveAmplitude);

    // Space Environment Theme
    this.skyWater.applySpaceTheme(next.spaceTheme, next.skyPreset);
    applySpaceThemeToIsland(this.handles, next.spaceTheme);

    // Swappable Object Variants (Hub, B2B, Heritage)
    (Object.keys(this.handles.hubVariants) as Array<keyof typeof this.handles.hubVariants>).forEach(
      (k) => {
        this.handles.hubVariants[k].visible = k === next.hubVariant;
      },
    );
    (Object.keys(this.handles.b2bVariants) as Array<keyof typeof this.handles.b2bVariants>).forEach(
      (k) => {
        this.handles.b2bVariants[k].visible = k === next.b2bVariant;
      },
    );
    (
      Object.keys(this.handles.heritageVariants) as Array<
        keyof typeof this.handles.heritageVariants
      >
    ).forEach((k) => {
      this.handles.heritageVariants[k].visible = k === next.heritageVariant;
    });

    // Creatures Pack
    this.birdSystem.setCreaturePack(next.creaturePack);
    this.creatureSystem.setCreaturePack(next.creaturePack);

    // FX toggles
    this.skyWater.setStageBeamsEnabled(next.stageBeamsEnabled);
    this.skyWater.setWaterAnimationEnabled(next.waterAnimationEnabled);
    if (!this.isSoftwareGl) {
      this.controls.autoRotate = next.autoRotateEnabled && this.perfMode !== 'battery_saver';
    }
  }

  public setB2bMood(industrySlug: B2bIndustrySlug, timeOfDay: TimeOfDaySlot): void {
    const seg = B2B_SPACE_MAP[industrySlug] ?? B2B_SPACE_MAP.cafe;
    _targetB2bColor.set(seg.lightingTintHex);

    const mappedSky = mapTimeOfDayToSkyPreset(timeOfDay);
    const mappedB2bVariant = mapIndustryToB2bVariant(industrySlug);
    this.applyCustomization({
      ...this.customization,
      skyPreset: mappedSky,
      b2bVariant: mappedB2bVariant,
    });
  }

  public setMasteredVisual(enabled: boolean): void {
    this.isMastered = enabled;
  }

  public setPerfMode(mode: PerfMode): void {
    this.perfMode = mode;
    this.applyPixelRatio();
    if (!this.isSoftwareGl) {
      this.controls.autoRotate = this.customization.autoRotateEnabled && mode !== 'battery_saver';
    }
  }

  public setRecordingMode(enabled: boolean): void {
    this.isRecordingMode = enabled;
    if (!this.isSoftwareGl) {
      this.controls.autoRotateSpeed = enabled ? 0.78 : 0.42;
      if (enabled) this.controls.autoRotate = true;
    }
  }

  /**
   * Renders a clean immediate frame and returns the WebGL canvas for HD PNG snapshot export.
   */
  public renderSnapshotCanvas(): HTMLCanvasElement {
    const useComposer =
      this.composer !== null &&
      !this.isSoftwareGl &&
      this.customization.bloomEnabled &&
      this.perfMode !== 'battery_saver';

    if (useComposer && this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    return this.renderer.domElement;
  }

  private emitProjectedPins(nowMs: number): void {
    if (!this.onPinsProjected || nowMs - this.lastPinEmitMs < 65) return;
    this.lastPinEmitMs = nowMs;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const pins: ProjectedZonePin[] = [];

    (Object.keys(this.handles.zoneAnchors) as ZoneId[]).forEach((id) => {
      _projVec.copy(this.handles.zoneAnchors[id]);
      _projVec.project(this.camera);
      const visible = _projVec.z >= -1 && _projVec.z <= 1;
      pins.push({
        id,
        x: ((_projVec.x + 1) / 2) * width,
        y: ((-_projVec.y + 1) / 2) * height,
        visible,
      });
    });

    this.onPinsProjected(pins);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.timeoutId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        this.timeoutId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        this.timeoutId = window.setTimeout(cb, 80);
      }
    };
    this.timeoutId = window.setTimeout(poll, 6);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const nowMs = performance.now();
    const isBatterySaver = this.perfMode === 'battery_saver';
    if (!this.isSoftwareGl && isBatterySaver && nowMs - this.lastRenderMs < 33) {
      this.frameId = requestAnimationFrame(this.tick);
      return;
    }
    this.lastRenderMs = nowMs;

    const delta = Math.min(this.clock.getDelta(), 0.08);
    const elapsed = this.clock.getElapsedTime();

    // 1. Smooth cubic camera fly-to
    if (this.flyActive) {
      this.flyProgress = Math.min(1, this.flyProgress + delta / this.flyDuration);
      const eased = 1 - Math.pow(1 - this.flyProgress, 3);
      this.camera.position.lerpVectors(this.flyStartPos, this.flyEndPos, eased);
      this.controls.target.lerpVectors(this.flyStartTarget, this.flyEndTarget, eased);
      if (this.flyProgress >= 1) this.flyActive = false;
    }
    this.controls.update();

    // 2. Smooth atmospheric lighting & fog interpolation (with optional gentle Day-Night arc)
    const lerpAlpha = 1 - Math.exp(-3.0 * delta);
    this.fog.color.lerp(_targetFogColor, lerpAlpha);
    this.fog.density = THREE.MathUtils.damp(this.fog.density, this.targetFogDensity, 3.0, delta);

    if (this.customization.dayNightCycleEnabled && !isBatterySaver) {
      this.dayNightPhase = (this.dayNightPhase + delta * 0.14) % (Math.PI * 2);
      const sunElevation = Math.sin(this.dayNightPhase); // -1 night -> +1 noon
      const arcAngle = this.dayNightPhase;
      this.keyLight.position.set(
        Math.cos(arcAngle) * 26,
        Math.max(4.5, 13 + sunElevation * 11),
        Math.sin(arcAngle) * 20,
      );

      const dayT = THREE.MathUtils.clamp((sunElevation + 1) * 0.5, 0, 1);
      if (dayT < 0.5) {
        _cycleSunTint.copy(_nightColor).lerp(_sunsetColor, dayT * 2);
        _cycleHemiTint.copy(_targetHemiSky).lerp(_sunsetColor, dayT * 1.1);
      } else {
        _cycleSunTint.copy(_sunsetColor).lerp(_dayColor, (dayT - 0.5) * 2);
        _cycleHemiTint.copy(_sunsetColor).lerp(_dayColor, (dayT - 0.5) * 1.4);
      }
      this.keyLight.color.lerp(_cycleSunTint, lerpAlpha);
      this.keyLight.intensity = THREE.MathUtils.damp(
        this.keyLight.intensity,
        1.15 + dayT * 1.45,
        2.5,
        delta,
      );
      this.hemiLight.color.lerp(_cycleHemiTint, lerpAlpha);
      this.hemiLight.groundColor.lerp(_targetHemiGround, lerpAlpha);
      this.hemiLight.intensity = THREE.MathUtils.damp(
        this.hemiLight.intensity,
        0.65 + dayT * 0.55,
        2.5,
        delta,
      );
    } else {
      this.keyLight.color.lerp(_targetSunColor, lerpAlpha);
      this.keyLight.intensity = THREE.MathUtils.damp(
        this.keyLight.intensity,
        this.targetSunIntensity,
        3.0,
        delta,
      );
      this.hemiLight.color.lerp(_targetHemiSky, lerpAlpha);
      this.hemiLight.groundColor.lerp(_targetHemiGround, lerpAlpha);
      this.hemiLight.intensity = THREE.MathUtils.damp(
        this.hemiLight.intensity,
        this.targetHemiIntensity,
        3.0,
        delta,
      );
    }

    this.rimLight.color.lerp(_targetRimColor, lerpAlpha);
    this.rimLight.intensity = THREE.MathUtils.damp(
      this.rimLight.intensity,
      this.targetRimIntensity,
      3.0,
      delta,
    );
    const dynamicEnvTarget =
      this.customization.spaceTheme === 'heritage_bay' && !isBatterySaver
        ? this.targetEnvIntensity +
          Math.sin(elapsed * 1.15 * this.customization.waveSpeed) *
            0.045 *
            this.customization.waveAmplitude
        : this.targetEnvIntensity;
    this.scene.environmentIntensity = THREE.MathUtils.damp(
      this.scene.environmentIntensity,
      dynamicEnvTarget,
      3.0,
      delta,
    );
    this.renderer.toneMappingExposure = THREE.MathUtils.damp(
      this.renderer.toneMappingExposure,
      this.targetExposure,
      3.0,
      delta,
    );
    if (this.customization.spaceTheme === 'heritage_bay' && !isBatterySaver) {
      this.scene.environmentRotation.y =
        (this.scene.environmentRotation.y + delta * 0.015 * this.customization.waveSpeed) %
        (Math.PI * 2);
    }
    this.skyWater.syncSunLight(this.keyLight.position, this.keyLight.color);

    _currentB2bColor.lerp(_targetB2bColor, lerpAlpha);
    this.handles.b2bAccentLight.color.copy(_currentB2bColor);
    this.handles.b2bCanopyStripMat.color.copy(_currentB2bColor);
    this.handles.b2bCanopyStripMat.emissive.copy(_currentB2bColor);
    this.handles.b2bLanternMat.emissive.copy(_currentB2bColor);

    // 3. Audio spectrum bands driving Hub, Audio Studio EQ & Stage Beams
    const bands = this.audioBridge.getSpectrumBands(12);
    const audioState = this.audioBridge.getState();
    const energy = bands.reduce((acc, v) => acc + v, 0) / bands.length;

    // Hub animations
    this.handles.hubVinylDisc.rotation.y += delta * (audioState.isPlaying ? 1.45 : 0.35);
    this.handles.hubLotusCrown.rotation.y += delta * 0.32;
    this.handles.hubDrones.forEach((drone, i) => {
      const a = elapsed * (i === 0 ? 0.72 : -0.62) + i * Math.PI;
      drone.position.set(Math.cos(a) * 1.95, 3.05 + Math.sin(elapsed * 2 + i) * 0.22, Math.sin(a) * 1.95);
      drone.rotation.y = -a;
    });
    this.handles.hubWaveRings.forEach((ring, idx) => {
      const bandVal = bands[idx * 3] ?? energy;
      const targetScale = 1.0 + bandVal * (0.2 + idx * 0.07);
      ring.scale.x = THREE.MathUtils.damp(ring.scale.x, targetScale, 9, delta);
      ring.scale.y = THREE.MathUtils.damp(ring.scale.y, targetScale, 9, delta);
    });

    // Audio Studio 12 reactive EQ bars
    const anySolo = Object.values(audioState.stems).some((s) => s.solo);
    const stemOrder: Array<'bass' | 'drums' | 'other' | 'vocals'> = [
      'bass',
      'drums',
      'other',
      'vocals',
    ];
    const masterBoost = this.isMastered ? 1.34 : 1.0;

    this.handles.eqBars.forEach((bar, i) => {
      const stemId = stemOrder[Math.floor(i / 3)];
      const stem = audioState.stems[stemId];
      const stemActive = anySolo ? stem.solo : !stem.muted;
      const rawVal = stemActive ? (bands[i] ?? 0.12) * masterBoost : 0.05;
      const targetH = THREE.MathUtils.clamp(0.18 + rawVal * 1.75, 0.14, 2.0);
      bar.scale.y = THREE.MathUtils.damp(bar.scale.y, targetH, 12, delta);

      const mat = this.handles.eqBarMaterials[i];
      if (mat) {
        mat.emissiveIntensity = THREE.MathUtils.damp(
          mat.emissiveIntensity,
          !stemActive ? 0.12 : this.isMastered ? 1.55 : 0.75,
          8,
          delta,
        );
      }
    });
    this.handles.studioTrimMat.emissiveIntensity = THREE.MathUtils.damp(
      this.handles.studioTrimMat.emissiveIntensity,
      this.isMastered ? 1.6 : 0.7,
      6,
      delta,
    );

    // AI Market rotating prism & license cards
    this.handles.aiPrismCore.rotation.y += delta * 0.65;
    this.handles.aiPrismCore.position.y = 2.15 + Math.sin(elapsed * 1.4) * 0.1;
    this.handles.aiOuterRings[0].rotation.z += delta * 0.45;
    this.handles.aiOuterRings[1].rotation.z -= delta * 0.34;
    this.handles.aiLicenseCards.forEach((card, i) => {
      const angle = elapsed * 0.3 + (i / 4) * Math.PI * 2;
      card.position.x = Math.cos(angle) * 2.15;
      card.position.z = Math.sin(angle) * 2.15;
      card.position.y = 1.82 + Math.sin(elapsed * 1.5 + i * 1.3) * 0.16;
      card.lookAt(0, card.position.y, 0);
    });

    // Heritage Dong Son drum slow rotation & beacon flame flicker
    this.handles.dongSonDrumTop.rotation.y += delta * 0.26;
    this.handles.heritageBeaconFlame.scale.set(
      1 + Math.sin(elapsed * 7) * 0.08,
      1 + Math.cos(elapsed * 9) * 0.14,
      1 + Math.sin(elapsed * 6) * 0.08,
    );
    this.handles.heritageGlowLight.intensity = 3.5 + Math.sin(elapsed * 1.9) * 0.35;

    // Zone selection rings glow
    (Object.keys(this.handles.zoneRings) as ZoneId[]).forEach((zid) => {
      const ring = this.handles.zoneRings[zid];
      const mat = ring.material as THREE.MeshStandardMaterial;
      const targetIntensity =
        zid === this.activeZone ? 1.45 : zid === this.hoveredZone ? 0.95 : 0.25;
      mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, targetIntensity, 8, delta);
    });

    // 4. Update all Living World Animation Systems & hydrated GLB behaviors
    this.skyWater.update(delta, elapsed, this.customization.windStrength, energy, isBatterySaver);
    this.windSystem.update(delta, elapsed, isBatterySaver);
    this.fireworksSystem.update(delta, elapsed, energy, isBatterySaver);
    this.birdSystem.update(delta, elapsed, this.customization.windStrength, isBatterySaver);
    this.creatureSystem.update(delta, elapsed, isBatterySaver);

    for (let i = 0; i < this.slowSpinGlbs.length; i += 1) {
      const item = this.slowSpinGlbs[i];
      if (!item.obj.visible) continue;
      item.obj.rotation.y += delta * item.speed * (isBatterySaver ? 0.4 : 1.0);
      if (item.hoverAmp > 0 && !isBatterySaver) {
        item.obj.position.y = item.baseY + Math.sin(elapsed * 1.45 + item.phase) * item.hoverAmp;
      }
    }

    const pulseEnergy = audioState.isPlaying ? energy * (this.isMastered ? 1.32 : 1.0) : 0.08;
    for (let i = 0; i < this.audioReactiveGlbs.length; i += 1) {
      const item = this.audioReactiveGlbs[i];
      if (!item.obj.visible) continue;
      const targetScaleY = item.baseScaleY * (1 + pulseEnergy * 0.055);
      item.obj.scale.y = THREE.MathUtils.damp(item.obj.scale.y, targetScaleY, 9, delta);
      for (let m = 0; m < item.emissiveMats.length; m += 1) {
        const entry = item.emissiveMats[m];
        const targetIntensity = entry.baseIntensity * (0.85 + pulseEnergy * 0.95);
        entry.mat.emissiveIntensity = THREE.MathUtils.damp(
          entry.mat.emissiveIntensity,
          targetIntensity,
          9,
          delta,
        );
      }
    }

    for (let i = 0; i < this.externalMixers.length; i += 1) {
      this.externalMixers[i].update(delta);
    }

    // 5. Render via Composer (Bloom) or direct WebGLRenderer
    const useComposer =
      this.composer !== null &&
      !this.isSoftwareGl &&
      this.customization.bloomEnabled &&
      !isBatterySaver;

    if (useComposer && this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (!this.isRecordingMode) {
      this.emitProjectedPins(nowMs);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.timeoutId);
    window.clearTimeout(this.idleResumeTimer);
    this.resizeObserver.disconnect();

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.handlePointerMoveBound);
    dom.removeEventListener('pointerdown', this.handlePointerDownBound);
    dom.removeEventListener('pointerup', this.handlePointerUpBound);
    dom.removeEventListener('webglcontextlost', this.handleContextLostBound);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestoredBound);

    this.externalMixers.forEach((m) => m.stopAllAction());
    this.externalMixers.length = 0;
    this.loadedGlbRoots.forEach((root) => {
      root.parent?.remove(root);
      disposeGlbObject(root);
    });
    this.loadedGlbRoots.length = 0;
    this.slowSpinGlbs.length = 0;
    this.audioReactiveGlbs.length = 0;

    this.controls.dispose();
    this.skyWater.dispose();
    this.windSystem.dispose();
    this.fireworksSystem.dispose();
    this.birdSystem.dispose();
    this.creatureSystem.dispose();
    this.handles.textures.forEach((tex) => tex.dispose());

    this.handles.islandGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });

    this.composer?.dispose();
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
