export type ZoneId =
  | 'hub'
  | 'b2b_spaces'
  | 'audio_studio'
  | 'ai_market'
  | 'ben_trong_dong';

export type B2bIndustrySlug =
  | 'cafe'
  | 'nha-hang'
  | 'bar-pub'
  | 'spa'
  | 'gym'
  | 'khach-san'
  | 'tre-em-edutainment'
  | 'mice-su-kien'
  | 'tiem-banh-tra-chieu'
  | 'barbershop'
  | 'gallery-bao-tang';

export type TimeOfDaySlot = '07:00' | '12:00' | '16:00' | '20:00';

export type PerfMode = 'auto' | 'high' | 'battery_saver';

export type StemId = 'vocals' | 'drums' | 'bass' | 'other';

export type SkyPresetId =
  | 'dong_son_sunset'
  | 'xone_aurora_night'
  | 'misty_dawn'
  | 'vibrant_day'
  | 'sky_lantern_festival';

export type WeatherMode = 'clear' | 'light_rain' | 'petals' | 'fireflies';

export type SpaceThemeId =
  | 'heritage_bay'
  | 'night_mirror'
  | 'concert_arena'
  | 'tropical_garden';

export type HubVariantId = 'x_gate_vinyl' | 'xone_music_drone' | 'lotus_drum';

export type B2bVariantId =
  | 'cafe_acoustic'
  | 'grand_piano_lounge'
  | 'bar_dj_club'
  | 'spa_lanterns';

export type HeritageVariantId =
  | 'drum_stilt_house'
  | 'lantern_dragon_festival'
  | 'spring_blossom_garden';

export type CreaturePackId =
  | 'lac_koi'
  | 'phoenix_qilin'
  | 'turtle_butterflies'
  | 'all';

export type CameraAnglePresetId =
  | 'flycam_overview'
  | 'heroic_low'
  | 'water_skim'
  | 'island_walk';

export interface WorldCustomizationState {
  skyPreset: SkyPresetId;
  weatherMode: WeatherMode;
  windStrength: number; // 0..1
  windDirectionDeg: number; // 0..360 degrees (0 = North, 90 = East)
  waveSpeed: number; // 0.2..2.0 multiplier
  waveAmplitude: number; // 0.2..2.0 multiplier
  spaceTheme: SpaceThemeId;
  hubVariant: HubVariantId;
  b2bVariant: B2bVariantId;
  heritageVariant: HeritageVariantId;
  creaturePack: CreaturePackId;
  bloomEnabled: boolean;
  stageBeamsEnabled: boolean;
  waterAnimationEnabled: boolean;
  autoRotateEnabled: boolean;
  dayNightCycleEnabled: boolean;
}

export interface SceneInteractionToast {
  id: string;
  title: string;
  message: string;
  accent: 'emerald' | 'gold';
}

export interface StemChannelState {
  muted: boolean;
  solo: boolean;
}

export type StemStateMap = Record<StemId, StemChannelState>;

export interface AudioBridgeState {
  isPlaying: boolean;
  isMastered: boolean;
  crowdNoiseLevel: number;
  stems: StemStateMap;
  industrySlug: B2bIndustrySlug;
  timeOfDay: TimeOfDaySlot;
  currentBpm: number;
  estimatedLufs: number;
}

export interface ShowcaseAudioBridge {
  start(): Promise<boolean>;
  stop(): void;
  togglePlay(): Promise<boolean>;
  setStemMute(stem: StemId, muted: boolean): void;
  setStemSolo(stem: StemId, solo: boolean): void;
  setMastered(enabled: boolean): void;
  setCrowdNoiseLevel(level: number): void;
  setMusicalContext(industrySlug: B2bIndustrySlug, timeOfDay: TimeOfDaySlot): void;
  setRainAmbienceEnabled?(enabled: boolean): void;
  playInteractionChime?(kind: 'creature' | 'water' | 'fireworks'): void;
  getSpectrumBands(bandCount?: number): number[];
  getState(): AudioBridgeState;
  subscribe(listener: (state: AudioBridgeState) => void): () => void;
  dispose(): void;
}

export enum ShowcaseTelemetryEvent {
  ZONE_SELECTED = 'ZONE_SELECTED',
  AUDIO_TOGGLED = 'AUDIO_TOGGLED',
  AUTO_TOUR_STARTED = 'AUTO_TOUR_STARTED',
  AUTO_TOUR_STOPPED = 'AUTO_TOUR_STOPPED',
  RECORDING_MODE_TOGGLED = 'RECORDING_MODE_TOGGLED',
  B2B_INDUSTRY_CHANGED = 'B2B_INDUSTRY_CHANGED',
  TIME_OF_DAY_CHANGED = 'TIME_OF_DAY_CHANGED',
  STEM_MIXER_CHANGED = 'STEM_MIXER_CHANGED',
  MASTER_AB_TOGGLED = 'MASTER_AB_TOGGLED',
  AI_CRITIC_SIMULATED = 'AI_CRITIC_SIMULATED',
  QUIZ_COMPLETED = 'QUIZ_COMPLETED',
  SHARE_CARD_EXPORTED = 'SHARE_CARD_EXPORTED',
  SOUND_PLAN_EXPORTED = 'SOUND_PLAN_EXPORTED',
  PERF_MODE_CHANGED = 'PERF_MODE_CHANGED',
  ROUTE_PREVIEW_OPENED = 'ROUTE_PREVIEW_OPENED',
  WORLD_CUSTOMIZED = 'WORLD_CUSTOMIZED',
  CREATURE_INTERACTED = 'CREATURE_INTERACTED',
  SNAPSHOT_CAPTURED = 'SNAPSHOT_CAPTURED',
  CAMERA_PRESET_CHANGED = 'CAMERA_PRESET_CHANGED',
  FIREWORKS_LAUNCHED = 'FIREWORKS_LAUNCHED',
}

export interface TelemetryPayload {
  event: ShowcaseTelemetryEvent;
  zone?: ZoneId;
  code?: string;
}

export interface XoneWorldProps {
  audioBridge?: ShowcaseAudioBridge;
  onNavigate?: (path: string) => void;
  onTelemetry?: (payload: TelemetryPayload) => void;
  assetBaseUrl?: string;
  initialZone?: ZoneId;
}

export interface ZoneDefinition {
  id: ZoneId;
  shortLabel: string;
  title: string;
  subtitle: string;
  accentHex: string;
  route: string;
}

export interface PlatformStat {
  label: string;
  value: string;
  detail: string;
}

export interface B2bSpaceSegment {
  slug: B2bIndustrySlug;
  name: string;
  bpmRange: string;
  minBpm: number;
  maxBpm: number;
  defaultBpm: number;
  genres: string[];
  instruments: string[];
  moodDirection: string;
  lightingTintHex: string;
  route: string;
  musicalScale: number[];
  grooveStyle: 'chill' | 'bossa' | 'house' | 'ambient' | 'energetic' | 'classical' | 'funk';
}

export type B2bSampleGenre = 'all' | 'lo-fi' | 'ambient' | 'edm' | 'acoustic';

export interface B2bSampleTrack {
  id: string;
  title: string;
  genre: Exclude<B2bSampleGenre, 'all'>;
  genreLabel: string;
  bpm: number;
  durationLabel: string;
  industrySlug: B2bIndustrySlug;
  timeOfDay: TimeOfDaySlot;
  moodNote: string;
}

export interface AiToolItem {
  id: string;
  name: string;
  subtitle: string;
  category: 'audio' | 'visual';
  route: string;
  badgeText: string;
}

export interface LicenseTier {
  id: string;
  name: string;
  priceVnd: number;
  priceLabel: string;
  summary: string;
  legalNote: string;
  isTopTier?: boolean;
}

export interface B2bPlanTier {
  id: 'co-ban' | 'tieu-chuan' | 'cao-cap';
  name: string;
  monthlyPricePerLocation: number;
  priceLabel: string;
  highlight: string;
}

export interface BillingCycleOption {
  months: 1 | 3 | 6 | 12;
  label: string;
  discountPercent: number;
}

export interface GameHubItem {
  id: string;
  name: string;
  subtitle: string;
  route: string;
  featured?: boolean;
}

export interface TourChapter {
  id: string;
  zone: ZoneId;
  startSec: number;
  endSec: number;
  chapterLabel: string;
  headline: string;
  subtitle: string;
  b2bIndustry?: B2bIndustrySlug;
  timeOfDay?: TimeOfDaySlot;
  masterEnabled?: boolean;
}

export interface QuizOption {
  id: string;
  label: string;
  caption: string;
  personaWeights: Record<string, number>;
}

export interface QuizQuestion {
  id: string;
  stepNumber: number;
  prompt: string;
  options: QuizOption[];
}

export interface MusicPersonaResult {
  id: string;
  title: string;
  tagline: string;
  description: string;
  bpmSignature: string;
  sonicTraits: string[];
  accentHex: string;
  recommendedRoutes: Array<{
    label: string;
    path: string;
    reason: string;
  }>;
}

export type ShareCardAspect = '1:1' | '9:16';

export interface B2bSoundPlanExportData {
  segment: B2bSpaceSegment;
  timeOfDay: TimeOfDaySlot;
  crowdNoisePercent: number;
  locations: number;
  plan: B2bPlanTier;
  cycle: BillingCycleOption;
  monthlyTotalVnd: number;
  cycleTotalVnd: number;
  savedVnd: number;
}

export interface ProjectedZonePin {
  id: ZoneId;
  x: number;
  y: number;
  visible: boolean;
}
