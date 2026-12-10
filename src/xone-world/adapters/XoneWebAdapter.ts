import type {
  AudioBridgeState,
  B2bIndustrySlug,
  ShowcaseAudioBridge,
  StemId,
  TelemetryPayload,
  TimeOfDaySlot,
  XoneWorldProps,
} from '../core/types';
import { DemoSandboxAdapter } from './DemoSandboxAdapter';

/**
 * Host application integration contract for embedding XONE World 3D inside xone.vn.
 * Supply your app's single audio controller and SPA router to keep audio playback
 * and navigation synchronized without duplicating AudioContext instances.
 */
export interface HostAudioControllerLike {
  playShowcaseLoop?: () => Promise<boolean>;
  pauseShowcaseLoop?: () => void;
  setStemState?: (stem: StemId, opts: { muted?: boolean; solo?: boolean }) => void;
  setMasterEnabled?: (enabled: boolean) => void;
  setCrowdAmbience?: (level: number) => void;
  setContext?: (industrySlug: B2bIndustrySlug, timeOfDay: TimeOfDaySlot) => void;
  readSpectrum?: (bandCount?: number) => number[];
}

export interface HostWebAdapterOptions {
  hostAudio?: HostAudioControllerLike;
  navigate: (path: string) => void;
  trackTelemetry?: (payload: TelemetryPayload) => void;
  assetBaseUrl?: string;
}

export function createXoneWebAdapter(
  options: HostWebAdapterOptions,
): Pick<XoneWorldProps, 'audioBridge' | 'onNavigate' | 'onTelemetry' | 'assetBaseUrl'> {
  const fallbackBridge = new DemoSandboxAdapter();

  const audioBridge: ShowcaseAudioBridge = options.hostAudio
    ? {
        start: async () =>
          options.hostAudio?.playShowcaseLoop
            ? options.hostAudio.playShowcaseLoop()
            : fallbackBridge.start(),
        stop: () => {
          options.hostAudio?.pauseShowcaseLoop?.();
          fallbackBridge.stop();
        },
        togglePlay: async () => fallbackBridge.togglePlay(),
        setStemMute: (stem, muted) => {
          options.hostAudio?.setStemState?.(stem, { muted });
          fallbackBridge.setStemMute(stem, muted);
        },
        setStemSolo: (stem, solo) => {
          options.hostAudio?.setStemState?.(stem, { solo });
          fallbackBridge.setStemSolo(stem, solo);
        },
        setMastered: (enabled) => {
          options.hostAudio?.setMasterEnabled?.(enabled);
          fallbackBridge.setMastered(enabled);
        },
        setCrowdNoiseLevel: (level) => {
          options.hostAudio?.setCrowdAmbience?.(level);
          fallbackBridge.setCrowdNoiseLevel(level);
        },
        setMusicalContext: (slug, slot) => {
          options.hostAudio?.setContext?.(slug, slot);
          fallbackBridge.setMusicalContext(slug, slot);
        },
        setRainAmbienceEnabled: (enabled) => {
          fallbackBridge.setRainAmbienceEnabled(enabled);
        },
        playInteractionChime: (kind) => {
          fallbackBridge.playInteractionChime(kind);
        },
        getSpectrumBands: (count = 12) =>
          options.hostAudio?.readSpectrum
            ? options.hostAudio.readSpectrum(count)
            : fallbackBridge.getSpectrumBands(count),
        getState: (): AudioBridgeState => fallbackBridge.getState(),
        subscribe: (listener) => fallbackBridge.subscribe(listener),
        dispose: () => fallbackBridge.dispose(),
      }
    : fallbackBridge;

  return {
    audioBridge,
    onNavigate: options.navigate,
    onTelemetry: options.trackTelemetry,
    assetBaseUrl: options.assetBaseUrl,
  };
}
