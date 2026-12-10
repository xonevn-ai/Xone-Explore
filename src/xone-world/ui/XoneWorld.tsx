import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { DemoSandboxAdapter } from '../adapters/DemoSandboxAdapter';
import type {
  AudioBridgeState,
  B2bIndustrySlug,
  CameraAnglePresetId,
  MusicPersonaResult,
  PerfMode,
  ProjectedZonePin,
  SceneInteractionToast,
  ShareCardAspect,
  ShowcaseAudioBridge,
  StemId,
  TimeOfDaySlot,
  TourChapter,
  WorldCustomizationState,
  XoneWorldProps,
  ZoneId,
} from '../core/types';
import { ShowcaseTelemetryEvent } from '../core/types';
import { MUSIC_PERSONAS } from '../core/identityQuiz';
import {
  composeSnapshotWithWatermark,
  downloadCanvasAsPng,
} from '../core/shareCardCanvas';
import {
  DEFAULT_WORLD_CUSTOMIZATION,
  SKY_PRESET_MAP,
  SPACE_THEMES,
  loadExplorePrefs,
  mapIndustryToB2bVariant,
  mapTimeOfDayToSkyPreset,
  saveExplorePrefs,
  type QuickMoodPreset,
} from '../core/worldPresets';
import { ZONE_MAP } from '../core/xoneCatalog';
import { DioramaEngine } from '../three/DioramaEngine';
import { BottomZoneDock } from './BottomZoneDock';
import { IdentityQuizModal } from './IdentityQuizModal';
import { NavigationPreviewModal } from './NavigationPreviewModal';
import { RecordingModeOverlay } from './RecordingModeOverlay';
import { ShareCardModal } from './ShareCardModal';
import { TopBar } from './TopBar';
import { TourProgressLeaf } from './TourProgressLeaf';
import { WorldCustomizerDrawer } from './WorldCustomizerDrawer';
import { ZoneDrawer } from './ZoneDrawer';
import { AiMarketPanel } from './panels/AiMarketPanel';
import { AudioStudioPanel } from './panels/AudioStudioPanel';
import { B2bSpacesPanel } from './panels/B2bSpacesPanel';
import { BenTrongDongPanel } from './panels/BenTrongDongPanel';
import { HubPanel } from './panels/HubPanel';

export function XoneWorld({
  audioBridge: injectedAudioBridge,
  onNavigate,
  onTelemetry,
  assetBaseUrl = '.',
  initialZone = 'hub',
}: XoneWorldProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<DioramaEngine | null>(null);
  const ownedAdapterRef = useRef<DemoSandboxAdapter | null>(null);
  const audioBridgeRef = useRef<ShowcaseAudioBridge | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  if (!audioBridgeRef.current) {
    if (injectedAudioBridge) {
      audioBridgeRef.current = injectedAudioBridge;
    } else {
      const demo = new DemoSandboxAdapter();
      ownedAdapterRef.current = demo;
      audioBridgeRef.current = demo;
    }
  }

  const audioBridge = audioBridgeRef.current;

  const [activeZone, setActiveZone] = useState<ZoneId>(initialZone);
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > 640 : true,
  );
  const [customizerOpen, setCustomizerOpen] = useState<boolean>(false);
  const [customization, setCustomization] = useState<WorldCustomizationState>(() => {
    const saved = loadExplorePrefs();
    return {
      ...DEFAULT_WORLD_CUSTOMIZATION,
      ...(saved.skyPreset ? { skyPreset: saved.skyPreset } : {}),
      ...(saved.spaceTheme ? { spaceTheme: saved.spaceTheme } : {}),
      ...(typeof saved.bloomEnabled === 'boolean' ? { bloomEnabled: saved.bloomEnabled } : {}),
    };
  });
  const initialCustomizationRef = useRef<WorldCustomizationState>(customization);
  const [activeCameraAngle, setActiveCameraAngle] =
    useState<CameraAnglePresetId | null>('flycam_overview');
  const [interactionToast, setInteractionToast] = useState<SceneInteractionToast | null>(null);

  const [perfMode, setPerfMode] = useState<PerfMode>(() => loadExplorePrefs().perfMode ?? 'auto');
  const initialPerfModeRef = useRef<PerfMode>(perfMode);
  const [isRecordingMode, setIsRecordingMode] = useState(false);
  const [isTourRunning, setIsTourRunning] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [lastPersona, setLastPersona] = useState<MusicPersonaResult>(MUSIC_PERSONAS.curator_b2b);
  const [sharePersona, setSharePersona] = useState<MusicPersonaResult | null>(null);
  const [navPreview, setNavPreview] = useState<{
    path: string;
    title: string;
    description?: string;
  } | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [zonePins, setZonePins] = useState<ProjectedZonePin[]>([]);
  const [audioState, setAudioState] = useState<AudioBridgeState>(() => audioBridge.getState());

  const onTelemetryRef = useRef(onTelemetry);
  onTelemetryRef.current = onTelemetry;

  const emitTelemetry = useCallback(
    (event: ShowcaseTelemetryEvent, zone?: ZoneId, code?: string) => {
      onTelemetryRef.current?.({ event, zone, code });
    },
    [],
  );

  const showToast = useCallback((toast: SceneInteractionToast) => {
    setInteractionToast(toast);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setInteractionToast(null);
      toastTimerRef.current = null;
    }, 4200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Subscribe to Web Audio state changes
  useEffect(() => {
    const unsub = audioBridge.subscribe((next) => setAudioState(next));
    return () => {
      unsub();
    };
  }, [audioBridge]);

  // Mount Three.js DioramaEngine once in isolated container ref
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    let engine: DioramaEngine;
    try {
      engine = new DioramaEngine({
        container,
        audioBridge,
        assetBaseUrl,
        initialZone,
        initialCustomization: initialCustomizationRef.current,
        onZoneSelect: (zone) => {
          setActiveZone(zone);
          setActiveCameraAngle(null);
          setDrawerOpen(true);
          if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setCustomizerOpen(false);
          }
          emitTelemetry(ShowcaseTelemetryEvent.ZONE_SELECTED, zone);
        },
        onZoneHover: (zone) => {
          setHoveredZone(zone);
        },
        onPinsProjected: (pins) => {
          setZonePins(pins);
        },
        onInteractionToast: (toast) => {
          showToast(toast);
          emitTelemetry(ShowcaseTelemetryEvent.CREATURE_INTERACTED, undefined, toast.id);
        },
        onContextLost: () => setContextLost(true),
        onContextRestored: () => setContextLost(false),
      });
    } catch {
      setWebglUnavailable(true);
      return () => {
        ownedAdapterRef.current?.dispose();
        ownedAdapterRef.current = null;
      };
    }

    if (initialPerfModeRef.current !== 'auto') {
      engine.setPerfMode(initialPerfModeRef.current);
    }

    setWebglUnavailable(false);
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
      ownedAdapterRef.current?.dispose();
      ownedAdapterRef.current = null;
    };
  }, [audioBridge, assetBaseUrl, initialZone, emitTelemetry, showToast]);

  // Persist non-PII visual preferences safely in localStorage
  useEffect(() => {
    saveExplorePrefs({
      skyPreset: customization.skyPreset,
      spaceTheme: customization.spaceTheme,
      bloomEnabled: customization.bloomEnabled,
      perfMode,
    });
  }, [customization.skyPreset, customization.spaceTheme, customization.bloomEnabled, perfMode]);

  // Sync subtle Web Audio rain ambience layer with active weather mode
  useEffect(() => {
    audioBridge.setRainAmbienceEnabled?.(customization.weatherMode === 'light_rain');
  }, [audioBridge, customization.weatherMode]);

  // Global keyboard shortcuts (Escape, 1-5 zones, Space audio, F fireworks, R reset camera, H clean recording)
  const shortcutHandlersRef = useRef<{
    selectZone: (z: ZoneId) => void;
    toggleAudio: () => void;
    launchFireworks: () => void;
    resetCamera: () => void;
    toggleRecording: () => void;
  }>({
    selectZone: () => {},
    toggleAudio: () => {},
    launchFireworks: () => {},
    resetCamera: () => {},
    toggleRecording: () => {},
  });

  useEffect(() => {
    const ZONE_KEYS: ZoneId[] = ['hub', 'b2b_spaces', 'audio_studio', 'ai_market', 'ben_trong_dong'];

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (navPreview) setNavPreview(null);
        else if (sharePersona) setSharePersona(null);
        else if (isQuizOpen) setIsQuizOpen(false);
        else if (isRecordingMode) {
          setIsRecordingMode(false);
          engineRef.current?.setRecordingMode(false);
        } else if (customizerOpen) {
          setCustomizerOpen(false);
        }
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      // Do not hijack keys while a modal dialog is open
      if (navPreview || sharePersona || isQuizOpen) return;

      if (e.key >= '1' && e.key <= '5') {
        const zone = ZONE_KEYS[Number(e.key) - 1];
        if (zone) {
          shortcutHandlersRef.current.selectZone(zone);
        }
        return;
      }

      if (e.code === 'Space') {
        // Avoid double-triggering focused buttons
        if (target?.tagName === 'BUTTON' || target?.tagName === 'A') return;
        e.preventDefault();
        shortcutHandlersRef.current.toggleAudio();
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === 'f') {
        shortcutHandlersRef.current.launchFireworks();
      } else if (lower === 'r') {
        shortcutHandlersRef.current.resetCamera();
      } else if (lower === 'h') {
        shortcutHandlersRef.current.toggleRecording();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navPreview, sharePersona, isQuizOpen, isRecordingMode, customizerOpen]);

  const handleSelectZone = useCallback(
    (zone: ZoneId) => {
      setActiveZone(zone);
      setActiveCameraAngle(null);
      setDrawerOpen(true);
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setCustomizerOpen(false);
      }
      engineRef.current?.flyToZone(zone);
      emitTelemetry(ShowcaseTelemetryEvent.ZONE_SELECTED, zone);
    },
    [emitTelemetry],
  );

  const handleToggleCustomizer = useCallback(() => {
    setCustomizerOpen((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setDrawerOpen(false);
      }
      return next;
    });
  }, []);

  const handleToggleDrawer = useCallback(() => {
    setDrawerOpen((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setCustomizerOpen(false);
      }
      return next;
    });
  }, []);

  const handleResetCamera = useCallback(() => {
    setActiveZone('hub');
    setActiveCameraAngle('flycam_overview');
    engineRef.current?.resetOverview();
  }, []);

  const handleUpdateCustomization = useCallback(
    (patch: Partial<WorldCustomizationState>) => {
      setCustomization((prev) => {
        const next: WorldCustomizationState = { ...prev, ...patch };
        engineRef.current?.applyCustomization(next);
        return next;
      });
      const firstKey = Object.keys(patch)[0];
      emitTelemetry(ShowcaseTelemetryEvent.WORLD_CUSTOMIZED, activeZone, firstKey);
    },
    [activeZone, emitTelemetry],
  );

  const handleLaunchFireworks = useCallback(() => {
    engineRef.current?.triggerFireworksSalvo(3);
    audioBridge.playInteractionChime?.('fireworks');
    emitTelemetry(ShowcaseTelemetryEvent.FIREWORKS_LAUNCHED, activeZone);
    showToast({
      id: `fireworks-${Date.now()}`,
      title: 'Pháo hoa XONE 3D',
      message: 'Loạt pháo hoa rực sáng trên bầu trời Vịnh Di Sản!',
      accent: 'gold',
    });
  }, [audioBridge, activeZone, emitTelemetry, showToast]);

  const handleApplyQuickMood = useCallback(
    (preset: QuickMoodPreset) => {
      setCustomization((prev) => {
        const next: WorldCustomizationState = { ...prev, ...preset.patch };
        engineRef.current?.applyCustomization(next);
        return next;
      });
      if (preset.triggerFireworks) {
        engineRef.current?.triggerFireworksSalvo(3);
        audioBridge.playInteractionChime?.('fireworks');
      }
      emitTelemetry(ShowcaseTelemetryEvent.WORLD_CUSTOMIZED, activeZone, preset.id);
      showToast({
        id: `mood-${preset.id}-${Date.now()}`,
        title: `Đã bật: ${preset.label}`,
        message: preset.triggerFireworks
          ? 'Bối cảnh bầu trời, ánh sáng và pháo hoa 3D đã được đồng bộ.'
          : 'Bối cảnh bầu trời, không gian và thời tiết đã được chuyển mượt mà.',
        accent: preset.triggerFireworks ? 'gold' : 'emerald',
      });
    },
    [audioBridge, activeZone, emitTelemetry, showToast],
  );

  const handleResetCustomization = useCallback(() => {
    setCustomization(DEFAULT_WORLD_CUSTOMIZATION);
    engineRef.current?.applyCustomization(DEFAULT_WORLD_CUSTOMIZATION);
    emitTelemetry(ShowcaseTelemetryEvent.WORLD_CUSTOMIZED, activeZone, 'reset');
    showToast({
      id: 'reset-world',
      title: 'Đã khôi phục bối cảnh mặc định',
      message: 'Hoàng hôn Đông Sơn · Vịnh Di Sản và toàn bộ sinh vật đồng hành.',
      accent: 'emerald',
    });
  }, [activeZone, emitTelemetry, showToast]);

  const handleSelectCameraAngle = useCallback(
    (angleId: CameraAnglePresetId) => {
      setActiveCameraAngle(angleId);
      engineRef.current?.flyToCameraAngle(angleId);
      emitTelemetry(ShowcaseTelemetryEvent.CAMERA_PRESET_CHANGED, activeZone, angleId);
    },
    [activeZone, emitTelemetry],
  );

  const handleCaptureHdSnapshot = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const rawCanvas = engine.renderSnapshotCanvas();
    const skyCfg = SKY_PRESET_MAP[customization.skyPreset];
    const spaceCfg = SPACE_THEMES.find((s) => s.id === customization.spaceTheme);
    const composed = composeSnapshotWithWatermark(
      rawCanvas,
      skyCfg?.label ?? 'Hoàng hôn Đông Sơn',
      spaceCfg?.label ?? 'Vịnh Di Sản',
    );
    downloadCanvasAsPng(
      composed,
      `xone-world-3d-${customization.skyPreset}-${customization.spaceTheme}.png`,
    );
    emitTelemetry(ShowcaseTelemetryEvent.SNAPSHOT_CAPTURED, activeZone, customization.skyPreset);
    showToast({
      id: 'snapshot-hd',
      title: 'Đã lưu ảnh 3D HD (PNG)',
      message: 'Ảnh chụp toàn cảnh không gian XONE World 3D đã được tải xuống máy.',
      accent: 'emerald',
    });
  }, [customization.skyPreset, customization.spaceTheme, activeZone, emitTelemetry, showToast]);

  const handleToggleAudio = useCallback(async () => {
    await audioBridge.togglePlay();
    emitTelemetry(ShowcaseTelemetryEvent.AUDIO_TOGGLED, activeZone);
  }, [audioBridge, activeZone, emitTelemetry]);

  const handleEnsureAudioPlaying = useCallback(async () => {
    if (!audioBridge.getState().isPlaying) {
      await audioBridge.start();
      emitTelemetry(ShowcaseTelemetryEvent.AUDIO_TOGGLED, activeZone);
    }
  }, [audioBridge, activeZone, emitTelemetry]);

  const handleIndustryChange = useCallback(
    (slug: B2bIndustrySlug) => {
      const slot = audioBridge.getState().timeOfDay;
      audioBridge.setMusicalContext(slug, slot);
      engineRef.current?.setB2bMood(slug, slot);
      setCustomization((prev) => ({
        ...prev,
        b2bVariant: mapIndustryToB2bVariant(slug),
      }));
      emitTelemetry(ShowcaseTelemetryEvent.B2B_INDUSTRY_CHANGED, 'b2b_spaces', slug);
    },
    [audioBridge, emitTelemetry],
  );

  const handleTimeOfDayChange = useCallback(
    (slot: TimeOfDaySlot) => {
      const slug = audioBridge.getState().industrySlug;
      audioBridge.setMusicalContext(slug, slot);
      engineRef.current?.setB2bMood(slug, slot);
      setCustomization((prev) => ({
        ...prev,
        skyPreset: mapTimeOfDayToSkyPreset(slot),
      }));
      emitTelemetry(ShowcaseTelemetryEvent.TIME_OF_DAY_CHANGED, 'b2b_spaces', slot);
    },
    [audioBridge, emitTelemetry],
  );

  const handleCrowdNoiseChange = useCallback(
    (level: number) => {
      audioBridge.setCrowdNoiseLevel(level);
    },
    [audioBridge],
  );

  const handleStemMuteToggle = useCallback(
    (stem: StemId, muted: boolean) => {
      audioBridge.setStemMute(stem, muted);
      emitTelemetry(ShowcaseTelemetryEvent.STEM_MIXER_CHANGED, 'audio_studio', `${stem}_mute`);
    },
    [audioBridge, emitTelemetry],
  );

  const handleStemSoloToggle = useCallback(
    (stem: StemId, solo: boolean) => {
      audioBridge.setStemSolo(stem, solo);
      emitTelemetry(ShowcaseTelemetryEvent.STEM_MIXER_CHANGED, 'audio_studio', `${stem}_solo`);
    },
    [audioBridge, emitTelemetry],
  );

  const handleMasterToggle = useCallback(
    (enabled: boolean) => {
      audioBridge.setMastered(enabled);
      engineRef.current?.setMasteredVisual(enabled);
      emitTelemetry(
        ShowcaseTelemetryEvent.MASTER_AB_TOGGLED,
        'audio_studio',
        enabled ? 'on' : 'off',
      );
    },
    [audioBridge, emitTelemetry],
  );

  const handlePerfModeChange = useCallback(
    (mode: PerfMode) => {
      setPerfMode(mode);
      engineRef.current?.setPerfMode(mode);
      emitTelemetry(ShowcaseTelemetryEvent.PERF_MODE_CHANGED, activeZone, mode);
    },
    [activeZone, emitTelemetry],
  );

  const handleToggleRecordingMode = useCallback(() => {
    setIsRecordingMode((prev) => {
      const next = !prev;
      engineRef.current?.setRecordingMode(next);
      emitTelemetry(
        ShowcaseTelemetryEvent.RECORDING_MODE_TOGGLED,
        activeZone,
        next ? 'on' : 'off',
      );
      return next;
    });
  }, [activeZone, emitTelemetry]);

  const handleToggleTour = useCallback(async () => {
    if (isTourRunning) {
      setIsTourRunning(false);
      emitTelemetry(ShowcaseTelemetryEvent.AUTO_TOUR_STOPPED, activeZone);
      return;
    }
    if (!audioBridge.getState().isPlaying) {
      await audioBridge.start();
    }
    setIsTourRunning(true);
    emitTelemetry(ShowcaseTelemetryEvent.AUTO_TOUR_STARTED, 'hub');
  }, [isTourRunning, audioBridge, activeZone, emitTelemetry]);

  const handleTourChapterChange = useCallback(
    (chapter: TourChapter) => {
      setActiveZone(chapter.zone);
      setActiveCameraAngle(null);
      engineRef.current?.flyToZone(chapter.zone);

      if (chapter.b2bIndustry && chapter.timeOfDay) {
        const ind = chapter.b2bIndustry;
        const slot = chapter.timeOfDay;
        audioBridge.setMusicalContext(ind, slot);
        engineRef.current?.setB2bMood(ind, slot);
        setCustomization((prev) => ({
          ...prev,
          b2bVariant: mapIndustryToB2bVariant(ind),
          skyPreset: mapTimeOfDayToSkyPreset(slot),
        }));
      }
      if (typeof chapter.masterEnabled === 'boolean') {
        audioBridge.setMastered(chapter.masterEnabled);
        engineRef.current?.setMasteredVisual(chapter.masterEnabled);
      }
    },
    [audioBridge],
  );

  const handleTourComplete = useCallback(() => {
    setIsTourRunning(false);
    setActiveZone('hub');
    engineRef.current?.flyToZone('hub');
  }, []);

  const handleNavigateRequest = useCallback(
    (path: string, title: string, description?: string) => {
      emitTelemetry(ShowcaseTelemetryEvent.ROUTE_PREVIEW_OPENED, activeZone, path);
      if (onNavigate) {
        onNavigate(path);
        return;
      }
      setNavPreview({ path, title, description });
    },
    [onNavigate, activeZone, emitTelemetry],
  );

  const handleQuizComplete = useCallback(
    (persona: MusicPersonaResult) => {
      setLastPersona(persona);
      emitTelemetry(ShowcaseTelemetryEvent.QUIZ_COMPLETED, activeZone, persona.id);
    },
    [activeZone, emitTelemetry],
  );

  const handleShareExported = useCallback(
    (aspect: ShareCardAspect) => {
      emitTelemetry(ShowcaseTelemetryEvent.SHARE_CARD_EXPORTED, activeZone, aspect);
    },
    [activeZone, emitTelemetry],
  );

  shortcutHandlersRef.current = {
    selectZone: handleSelectZone,
    toggleAudio: () => {
      void handleToggleAudio();
    },
    launchFireworks: handleLaunchFireworks,
    resetCamera: handleResetCamera,
    toggleRecording: handleToggleRecordingMode,
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#070d16] select-none">
      {/* Dedicated isolated WebGL canvas container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full"
        aria-label="Mô hình tương tác 3D XONE World"
      />

      {/* Graceful fallback if WebGL is unavailable on device/browser */}
      {webglUnavailable && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center p-6"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.16), rgba(7, 13, 22, 0.96) 62%)',
          }}
        >
          <div className="max-w-sm rounded-2xl border border-emerald-500/30 bg-[#0b1320]/90 p-5 text-center shadow-2xl">
            <p className="text-xs font-semibold text-emerald-300">Chế độ tương tác 2D dự phòng</p>
            <h2 className="mt-1 text-sm font-bold text-white">
              Thiết bị đang tắt tăng tốc WebGL 3D
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Bạn vẫn có thể nghe thử âm thanh Web Audio, trộn 4 stems, tính phí B2B, làm trắc
              nghiệm 30s và xuất thẻ PNG qua các bảng điều khiển bên dưới.
            </p>
          </div>
        </div>
      )}

      {/* Graceful fallback if WebGL context is lost */}
      {contextLost && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#070d16]/95 p-6 text-center">
          <div className="max-w-sm rounded-2xl border border-emerald-500/30 bg-[#0b1320] p-5">
            <h2 className="text-sm font-bold text-white">
              Đang khôi phục bối cảnh đồ họa 3D
            </h2>
            <p className="mt-2 text-xs text-slate-300">
              Trình duyệt vừa tạm ngắt WebGL để tiết kiệm tài nguyên. Khung cảnh đảo XONE sẽ tự khôi
              phục sau giây lát.
            </p>
          </div>
        </div>
      )}

      {/* Minimal 3D-projected clickable zone pins over the diorama */}
      {!isRecordingMode && !contextLost && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {zonePins.map((pin) => {
            if (!pin.visible) return null;
            const meta = ZONE_MAP[pin.id];
            const isSelected = activeZone === pin.id;
            const isHovered = hoveredZone === pin.id;
            const isHeritage = pin.id === 'ben_trong_dong';
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => handleSelectZone(pin.id)}
                style={{
                  transform: `translate3d(${Math.round(pin.x)}px, ${Math.round(pin.y)}px, 0) translate(-50%, -100%)`,
                }}
                className={`pointer-events-auto absolute left-0 top-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold shadow-lg transition-colors whitespace-nowrap ${
                  isSelected
                    ? isHeritage
                      ? 'border-amber-300/80 bg-[#0b1320]/95 text-amber-200'
                      : 'border-emerald-400/80 bg-[#0b1320]/95 text-emerald-200'
                    : isHovered
                      ? 'border-emerald-400/60 bg-[#0b1320]/92 text-white'
                      : 'border-slate-700/75 bg-[#0b1320]/78 text-slate-200 hover:border-emerald-400/50 hover:text-white'
                }`}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Living Creature / Water / Snapshot floating Vietnamese micro-toast */}
      {!isRecordingMode && interactionToast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 top-[74px] z-30 flex justify-center px-4"
        >
          <div
            className={`pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl border px-3.5 py-2.5 shadow-2xl ${
              interactionToast.accent === 'gold'
                ? 'border-amber-300/55 bg-[#0b1320]/95 text-amber-50'
                : 'border-emerald-400/55 bg-[#0b1320]/95 text-emerald-50'
            }`}
          >
            <Sparkles
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                interactionToast.accent === 'gold' ? 'text-amber-300' : 'text-emerald-400'
              }`}
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold leading-tight">{interactionToast.title}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                {interactionToast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInteractionToast(null)}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Đóng thông báo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Standard interactive HUD vs Clean Video Recording Mode */}
      {isRecordingMode ? (
        <RecordingModeOverlay
          isTourRunning={isTourRunning}
          onExitRecordingMode={handleToggleRecordingMode}
          onToggleTour={handleToggleTour}
        />
      ) : (
        <>
          <TopBar
            isPlaying={audioState.isPlaying}
            isTourRunning={isTourRunning}
            isCustomizerOpen={customizerOpen}
            currentBpm={audioState.currentBpm}
            onToggleAudio={handleToggleAudio}
            onToggleTour={handleToggleTour}
            onToggleCustomizer={handleToggleCustomizer}
            onToggleRecordingMode={handleToggleRecordingMode}
            onOpenQuiz={() => setIsQuizOpen(true)}
            onOpenShareCard={() => setSharePersona(lastPersona)}
            onResetCamera={handleResetCamera}
          />

          {/* Left-edge World Studio Customizer Drawer */}
          <WorldCustomizerDrawer
            isOpen={customizerOpen}
            customization={customization}
            activeCameraAngle={activeCameraAngle}
            perfMode={perfMode}
            onClose={() => setCustomizerOpen(false)}
            onUpdateCustomization={handleUpdateCustomization}
            onApplyQuickMood={handleApplyQuickMood}
            onLaunchFireworks={handleLaunchFireworks}
            onResetCustomization={handleResetCustomization}
            onSelectCameraAngle={handleSelectCameraAngle}
            onPerfModeChange={handlePerfModeChange}
            onCaptureSnapshot={handleCaptureHdSnapshot}
          />

          {/* Compact left-bottom orbit & interaction hint on desktop */}
          {!customizerOpen && (
            <div className="pointer-events-none fixed bottom-20 left-4 z-10 hidden lg:block">
              <div className="rounded-lg border border-slate-800/80 bg-[#0b1320]/82 px-3 py-1.5 text-[11px] text-slate-400">
                Kéo xoay đảo · Cuộn thu phóng · Nhấp phân khu, sinh vật hoặc mặt nước
              </div>
            </div>
          )}

          <ZoneDrawer
            activeZone={activeZone}
            isOpen={drawerOpen}
            onClose={() => setDrawerOpen(false)}
          >
            {activeZone === 'hub' && (
              <HubPanel
                onSelectZone={handleSelectZone}
                onStartTour={handleToggleTour}
                onOpenQuiz={() => setIsQuizOpen(true)}
              />
            )}

            {activeZone === 'b2b_spaces' && (
              <B2bSpacesPanel
                industrySlug={audioState.industrySlug}
                timeOfDay={audioState.timeOfDay}
                crowdNoiseLevel={audioState.crowdNoiseLevel}
                currentBpm={audioState.currentBpm}
                isPlaying={audioState.isPlaying}
                onIndustryChange={handleIndustryChange}
                onTimeOfDayChange={handleTimeOfDayChange}
                onCrowdNoiseChange={handleCrowdNoiseChange}
                onEnsureAudioPlaying={handleEnsureAudioPlaying}
                onNavigateRequest={handleNavigateRequest}
                onSoundPlanExported={() =>
                  emitTelemetry(
                    ShowcaseTelemetryEvent.SOUND_PLAN_EXPORTED,
                    'b2b_spaces',
                    audioState.industrySlug,
                  )
                }
              />
            )}

            {activeZone === 'audio_studio' && (
              <AudioStudioPanel
                isPlaying={audioState.isPlaying}
                isMastered={audioState.isMastered}
                estimatedLufs={audioState.estimatedLufs}
                stems={audioState.stems}
                onEnsureAudioPlaying={handleEnsureAudioPlaying}
                onStemMuteToggle={handleStemMuteToggle}
                onStemSoloToggle={handleStemSoloToggle}
                onMasterToggle={handleMasterToggle}
                onNavigateRequest={handleNavigateRequest}
              />
            )}

            {activeZone === 'ai_market' && (
              <AiMarketPanel
                onCriticSimulated={() =>
                  emitTelemetry(ShowcaseTelemetryEvent.AI_CRITIC_SIMULATED, 'ai_market')
                }
                onNavigateRequest={handleNavigateRequest}
              />
            )}

            {activeZone === 'ben_trong_dong' && (
              <BenTrongDongPanel onNavigateRequest={handleNavigateRequest} />
            )}
          </ZoneDrawer>

          <BottomZoneDock
            activeZone={activeZone}
            drawerOpen={drawerOpen}
            onSelectZone={handleSelectZone}
            onToggleDrawer={handleToggleDrawer}
          />
        </>
      )}

      {/* Isolated 60s Auto-Tour progress & cinematic subtitles leaf */}
      <TourProgressLeaf
        isRunning={isTourRunning}
        isRecordingMode={isRecordingMode}
        onChapterChange={handleTourChapterChange}
        onComplete={handleTourComplete}
        onStop={() => {
          setIsTourRunning(false);
          emitTelemetry(ShowcaseTelemetryEvent.AUTO_TOUR_STOPPED, activeZone);
        }}
      />

      {/* 30s Identity Quiz Modal */}
      <IdentityQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        onComplete={handleQuizComplete}
        onOpenShareCard={(persona) => {
          setIsQuizOpen(false);
          setSharePersona(persona);
        }}
        onNavigateRequest={handleNavigateRequest}
      />

      {/* High-DPI Canvas Share Card Modal (1:1 & 9:16 PNG export) */}
      <ShareCardModal
        persona={sharePersona}
        onClose={() => setSharePersona(null)}
        onExported={handleShareExported}
      />

      {/* Sandbox-safe destination link preview modal */}
      <NavigationPreviewModal
        target={navPreview}
        onClose={() => setNavPreview(null)}
      />
    </div>
  );
}
