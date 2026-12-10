import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  B2bIndustrySlug,
  PerfMode,
  ProjectedZonePin,
  ShowcaseAudioBridge,
  TimeOfDaySlot,
  ZoneId,
} from '../core/types';
import { B2B_SPACE_MAP, TIME_OF_DAY_SLOTS } from '../core/xoneCatalog';
import {
  disposeObjectSubtree,
  loadAllZoneGlbs,
  type LoadedZoneGlbHandles,
} from './zoneGlbLoader';
import { buildProceduralDiorama, type ProceduralDioramaHandles } from './proceduralProps';

export interface DioramaEngineOptions {
  container: HTMLElement;
  audioBridge: ShowcaseAudioBridge;
  assetBaseUrl?: string;
  initialZone?: ZoneId;
  onZoneSelect?: (zone: ZoneId) => void;
  onZoneHover?: (zone: ZoneId | null) => void;
  onPinsProjected?: (pins: ProjectedZonePin[]) => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

interface CameraPreset {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

const CAMERA_PRESETS: Record<ZoneId, CameraPreset> = {
  hub: {
    position: new THREE.Vector3(0.5, 11.2, 18.8),
    target: new THREE.Vector3(0, 1.4, 0),
  },
  b2b_spaces: {
    position: new THREE.Vector3(-0.4, 5.4, 2.1),
    target: new THREE.Vector3(-5.0, 1.3, -4.1),
  },
  audio_studio: {
    position: new THREE.Vector3(0.4, 5.4, 2.1),
    target: new THREE.Vector3(5.0, 1.25, -4.1),
  },
  ai_market: {
    position: new THREE.Vector3(-11.4, 6.0, 10.8),
    target: new THREE.Vector3(-5.0, 1.8, 4.1),
  },
  ben_trong_dong: {
    position: new THREE.Vector3(11.6, 5.8, 10.8),
    target: new THREE.Vector3(5.0, 1.35, 4.2),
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

// Module-scope reusable scratch objects (zero per-frame GC)
const _projVec = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();
const _targetSkyColor = new THREE.Color('#070d16');
const _targetSunColor = new THREE.Color('#fbbf24');
const _targetB2bColor = new THREE.Color('#f59e0b');
const _currentSkyColor = new THREE.Color('#070d16');
const _currentB2bColor = new THREE.Color('#f59e0b');

export class DioramaEngine {
  private container: HTMLElement;
  private audioBridge: ShowcaseAudioBridge;
  private onZoneSelect?: (zone: ZoneId) => void;
  private onZoneHover?: (zone: ZoneId | null) => void;
  private onPinsProjected?: (pins: ProjectedZonePin[]) => void;

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private envTexture: THREE.Texture;
  private handles: ProceduralDioramaHandles;
  private glbHandles: LoadedZoneGlbHandles = {
    roots: [],
    aiCrystalRoot: null,
    dongSonRoot: null,
    lacBirdsRoot: null,
  };

  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private fog: THREE.FogExp2;

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2(-99, -99);
  private pointerDownPos = { x: 0, y: 0 };
  private lastRaycastMs = 0;

  private activeZone: ZoneId = 'hub';
  private hoveredZone: ZoneId | null = null;
  private perfMode: PerfMode = 'auto';
  private isRecordingMode = false;
  private isMastered = false;
  private targetSunIntensity = 1.45;

  // Smooth camera fly-to state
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
    this.activeZone = options.initialZone ?? 'hub';
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.scene = new THREE.Scene();
    this.scene.background = _currentSkyColor.clone();
    this.fog = new THREE.FogExp2('#070d16', 0.021);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 140);
    const initialPreset = CAMERA_PRESETS[this.activeZone];
    this.camera.position.copy(initialPreset.position);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.applyPixelRatio();

    this.container.appendChild(this.renderer.domElement);

    // Mandatory RoomEnvironment PBR reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;
    pmrem.dispose();

    // Warm/cool 3-point studio lighting rig
    this.hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0b1320, 0.85);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfbbf24, 1.5);
    this.keyLight.position.set(14, 20, 12);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.left = -15;
    this.keyLight.shadow.camera.right = 15;
    this.keyLight.shadow.camera.top = 15;
    this.keyLight.shadow.camera.bottom = -15;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x10b981, 0.9);
    this.rimLight.position.set(-15, 11, -14);
    this.scene.add(this.rimLight);

    // Build unified procedural Floating Tech-Heritage Island
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.handles = buildProceduralDiorama(maxAniso, this.isSoftwareGl);
    this.scene.add(this.handles.islandGroup);

    // Load curated local/same-origin GLB models over instant procedural fallbacks
    if (options.assetBaseUrl) {
      void loadAllZoneGlbs(options.assetBaseUrl, this.handles, () => this.disposed).then(
        (loadedHandles) => {
          if (this.disposed) {
            loadedHandles.roots.forEach((r) => disposeObjectSubtree(r));
            return;
          }
          this.glbHandles = loadedHandles;
        },
      );
    }

    // OrbitControls with clamped polar angle & smooth damping
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(initialPreset.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 8.5;
    this.controls.maxDistance = 30;
    this.controls.minPolarAngle = 0.24;
    this.controls.maxPolarAngle = Math.PI * 0.44;
    this.controls.autoRotate = !this.isSoftwareGl;
    this.controls.autoRotateSpeed = 0.48;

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
        if (!this.disposed && !this.isSoftwareGl && this.perfMode !== 'battery_saver') {
          this.controls.autoRotate = true;
        }
      }, 6500);
    });

    // Raycaster restricted to Layer 1 invisible hit proxies
    this.raycaster.layers.set(1);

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

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.setB2bMood('cafe', '16:00');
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
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.handles.hitTargets, false);
    const nextHover = (hits[0]?.object?.userData?.zoneId as ZoneId | undefined) ?? null;

    if (nextHover !== this.hoveredZone) {
      this.hoveredZone = nextHover;
      this.renderer.domElement.style.cursor = nextHover ? 'pointer' : 'grab';
      this.onZoneHover?.(nextHover);
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  }

  private handlePointerUp(e: PointerEvent): void {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return; // Dragged orbit, not click

    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.handles.hitTargets, false);
    const clickedZone = hits[0]?.object?.userData?.zoneId as ZoneId | undefined;
    if (clickedZone) {
      this.flyToZone(clickedZone);
      this.onZoneSelect?.(clickedZone);
    }
  }

  public flyToZone(zone: ZoneId): void {
    this.activeZone = zone;
    const preset = CAMERA_PRESETS[zone];
    this.flyStartPos.copy(this.camera.position);
    this.flyEndPos.copy(preset.position);
    this.flyStartTarget.copy(this.controls.target);
    this.flyEndTarget.copy(preset.target);
    this.flyProgress = 0;
    this.flyActive = true;
  }

  public resetOverview(): void {
    this.flyToZone('hub');
  }

  public setB2bMood(industrySlug: B2bIndustrySlug, timeOfDay: TimeOfDaySlot): void {
    const seg = B2B_SPACE_MAP[industrySlug] ?? B2B_SPACE_MAP.cafe;
    const slotInfo =
      TIME_OF_DAY_SLOTS.find((s) => s.slot === timeOfDay) ?? TIME_OF_DAY_SLOTS[2];

    _targetSkyColor.set(slotInfo.skyHex);
    _targetSunColor.set(slotInfo.sunHex);
    _targetB2bColor.set(seg.lightingTintHex);
    this.targetSunIntensity = slotInfo.sunIntensity;
  }

  public setMasteredVisual(enabled: boolean): void {
    this.isMastered = enabled;
  }

  public setPerfMode(mode: PerfMode): void {
    this.perfMode = mode;
    this.applyPixelRatio();
    this.handles.starPoints.visible = mode !== 'battery_saver';
    if (!this.isSoftwareGl) {
      this.controls.autoRotate = mode !== 'battery_saver';
    }
  }

  public setRecordingMode(enabled: boolean): void {
    this.isRecordingMode = enabled;
    if (!this.isSoftwareGl) {
      this.controls.autoRotateSpeed = enabled ? 0.82 : 0.48;
      if (enabled) this.controls.autoRotate = true;
    }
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
    // Battery saver caps frame pacing cleanly at ~30fps
    if (!this.isSoftwareGl && this.perfMode === 'battery_saver') {
      if (nowMs - this.lastRenderMs < 33) {
        this.frameId = requestAnimationFrame(this.tick);
        return;
      }
    }
    this.lastRenderMs = nowMs;

    const delta = Math.min(this.clock.getDelta(), 0.08);
    const elapsed = this.clock.getElapsedTime();

    // 1. Smooth cubic ease-out camera fly-to
    if (this.flyActive) {
      this.flyProgress = Math.min(1, this.flyProgress + delta / this.flyDuration);
      const eased = 1 - Math.pow(1 - this.flyProgress, 3);
      this.camera.position.lerpVectors(this.flyStartPos, this.flyEndPos, eased);
      this.controls.target.lerpVectors(this.flyStartTarget, this.flyEndTarget, eased);
      if (this.flyProgress >= 1) {
        this.flyActive = false;
      }
    }

    this.controls.update();

    // 2. Smooth atmospheric lighting & B2B pavilion color transitions
    const colorLerp = 1 - Math.exp(-3.2 * delta);
    _currentSkyColor.lerp(_targetSkyColor, colorLerp);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(_currentSkyColor);
    }
    this.fog.color.copy(_currentSkyColor);
    this.keyLight.color.lerp(_targetSunColor, colorLerp);
    this.keyLight.intensity = THREE.MathUtils.damp(
      this.keyLight.intensity,
      this.targetSunIntensity,
      3.2,
      delta,
    );

    _currentB2bColor.lerp(_targetB2bColor, colorLerp);
    this.handles.b2bAccentLight.color.copy(_currentB2bColor);
    this.handles.b2bCanopyStripMat.color.copy(_currentB2bColor);
    this.handles.b2bCanopyStripMat.emissive.copy(_currentB2bColor);
    this.handles.b2bLanternMat.emissive.copy(_currentB2bColor);

    // 3. Read audio spectrum bands for reactive Hub & Audio Studio visuals
    const bands = this.audioBridge.getSpectrumBands(12);
    const audioState = this.audioBridge.getState();
    const energy = bands.reduce((acc, v) => acc + v, 0) / bands.length;

    // Hub animations: spinning vinyl, pulsing holographic wave rings, hovering X totem
    this.handles.hubVinylDisc.rotation.y += delta * (audioState.isPlaying ? 1.35 : 0.32);
    this.handles.hubEmblem.rotation.y = Math.sin(elapsed * 0.55) * 0.42;
    this.handles.hubEmblem.position.y = 3.22 + Math.sin(elapsed * 1.6) * 0.1;

    this.handles.hubWaveRings.forEach((ring, idx) => {
      const bandVal = bands[idx * 3] ?? energy;
      const targetScale = 1.0 + bandVal * (0.22 + idx * 0.08);
      ring.scale.x = THREE.MathUtils.damp(ring.scale.x, targetScale, 9, delta);
      ring.scale.y = THREE.MathUtils.damp(ring.scale.y, targetScale, 9, delta);
    });

    // Audio Studio 12 reactive EQ bars mapped across 4 stems
    const anySolo = Object.values(audioState.stems).some((s) => s.solo);
    const stemOrder: Array<'bass' | 'drums' | 'other' | 'vocals'> = [
      'bass',
      'drums',
      'other',
      'vocals',
    ];
    const masterBoost = this.isMastered ? 1.32 : 1.0;

    this.handles.eqBars.forEach((bar, i) => {
      const stemId = stemOrder[Math.floor(i / 3)];
      const stem = audioState.stems[stemId];
      const stemActive = anySolo ? stem.solo : !stem.muted;
      const rawVal = stemActive ? (bands[i] ?? 0.12) * masterBoost : 0.05;
      const targetH = THREE.MathUtils.clamp(0.16 + rawVal * 1.68, 0.14, 1.92);
      bar.scale.y = THREE.MathUtils.damp(bar.scale.y, targetH, 12, delta);

      const mat = this.handles.eqBarMaterials[i];
      if (mat) {
        const targetEmissive = !stemActive ? 0.12 : this.isMastered ? 1.55 : 0.72;
        mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, targetEmissive, 8, delta);
      }
    });
    this.handles.studioTrimMat.emissiveIntensity = THREE.MathUtils.damp(
      this.handles.studioTrimMat.emissiveIntensity,
      this.isMastered ? 1.6 : 0.65,
      6,
      delta,
    );

    // AI Market rotating prism core, golden rings, and bobbing license cards
    if (this.glbHandles.aiCrystalRoot) {
      this.glbHandles.aiCrystalRoot.rotation.y += delta * 0.48;
      this.glbHandles.aiCrystalRoot.position.y = 0.86 + Math.sin(elapsed * 1.4) * 0.08;
    } else {
      this.handles.aiPrismCore.rotation.y += delta * 0.68;
      this.handles.aiPrismCore.position.y = 2.05 + Math.sin(elapsed * 1.4) * 0.1;
    }
    this.handles.aiOuterRings[0].rotation.z += delta * 0.45;
    this.handles.aiOuterRings[1].rotation.z -= delta * 0.34;
    this.handles.aiLicenseCards.forEach((card, i) => {
      const angle = elapsed * 0.32 + (i / 4) * Math.PI * 2;
      card.position.x = Math.cos(angle) * 2.18;
      card.position.z = Math.sin(angle) * 2.18;
      card.position.y = 1.72 + Math.sin(elapsed * 1.5 + i * 1.3) * 0.18;
      card.lookAt(0, card.position.y, 0);
    });

    // Heritage Sanctuary: slow Dong Son drum rotation & peaceful circling Lac birds
    if (this.glbHandles.dongSonRoot) {
      this.glbHandles.dongSonRoot.rotation.y += delta * 0.22;
    } else {
      this.handles.dongSonDrumTop.rotation.y += delta * 0.28;
    }
    this.handles.lacBirdsGroup.rotation.y -= delta * 0.38;
    this.handles.lacBirdsGroup.position.y = 3.12 + Math.sin(elapsed * 1.1) * 0.14;
    this.handles.heritageGlowLight.intensity = 3.5 + Math.sin(elapsed * 1.8) * 0.35;

    // Active / Hovered zone ring highlight
    (Object.keys(this.handles.zoneRings) as ZoneId[]).forEach((zid) => {
      const ring = this.handles.zoneRings[zid];
      const mat = ring.material as THREE.MeshStandardMaterial;
      const isFocused = zid === this.activeZone;
      const isHovered = zid === this.hoveredZone;
      const targetIntensity = isFocused ? 1.45 : isHovered ? 1.0 : 0.28;
      mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, targetIntensity, 8, delta);
    });

    // Floating background rocks & starlight drift (paused in battery_saver)
    if (this.perfMode !== 'battery_saver') {
      this.handles.starPoints.rotation.y += delta * 0.015;
      this.handles.floatingRockBaseTransforms.forEach((item, idx) => {
        _dummyObj.position.set(
          item.pos.x,
          item.pos.y + Math.sin(elapsed * 0.6 + item.phase) * 0.32,
          item.pos.z,
        );
        _dummyObj.rotation.set(
          item.rot.x + elapsed * 0.06,
          item.rot.y + elapsed * 0.08,
          item.rot.z,
        );
        _dummyObj.scale.setScalar(item.scale);
        _dummyObj.updateMatrix();
        this.handles.floatingRocks.setMatrixAt(idx, _dummyObj.matrix);
      });
      this.handles.floatingRocks.instanceMatrix.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);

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

    this.controls.dispose();
    this.envTexture.dispose();
    this.handles.textures.forEach((tex) => tex.dispose());
    this.glbHandles.roots.forEach((root) => disposeObjectSubtree(root));

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
