import type {
  B2bIndustrySlug,
  B2bVariantId,
  CameraAnglePresetId,
  CreaturePackId,
  HeritageVariantId,
  HubVariantId,
  PerfMode,
  SkyPresetId,
  SpaceThemeId,
  TimeOfDaySlot,
  WeatherMode,
  WorldCustomizationState,
} from './types';

export interface SkyPresetConfig {
  id: SkyPresetId;
  label: string;
  caption: string;
  swatchHex: string;
  optionalSkyFile?: string;
  zenithHex: string;
  midSkyHex: string;
  horizonHex: string;
  nadirHex: string;
  fogHex: string;
  fogDensity: number;
  sunHex: string;
  sunIntensity: number;
  sunDirection: [number, number, number];
  hemiSkyHex: string;
  hemiGroundHex: string;
  hemiIntensity: number;
  rimHex: string;
  rimIntensity: number;
  waterDeepHex: string;
  waterShallowHex: string;
  waterFresnelHex: string;
  showStars: boolean;
  showAurora: boolean;
  showSkyLanterns: boolean;
}

export const SKY_PRESETS: SkyPresetConfig[] = [
  {
    id: 'dong_son_sunset',
    label: 'Hoàng hôn Đông Sơn',
    caption: 'Ánh tà dương vàng đồng ôm lấy mặt vịnh và trống đồng',
    swatchHex: '#f59e0b',
    optionalSkyFile: 'sky/sky-sunset.webp',
    zenithHex: '#0d1026',
    midSkyHex: '#352248',
    horizonHex: '#e07a3b',
    nadirHex: '#08101c',
    fogHex: '#251a30',
    fogDensity: 0.011,
    sunHex: '#ffbe6b',
    sunIntensity: 2.15,
    sunDirection: [-24, 11, -18],
    hemiSkyHex: '#fda468',
    hemiGroundHex: '#10222f',
    hemiIntensity: 0.92,
    rimHex: '#10b981',
    rimIntensity: 0.95,
    waterDeepHex: '#0b1e2d',
    waterShallowHex: '#155e63',
    waterFresnelHex: '#f6a861',
    showStars: true,
    showAurora: false,
    showSkyLanterns: false,
  },
  {
    id: 'xone_aurora_night',
    label: 'Đêm Cực Quang XONE',
    caption: 'Dải cực quang ngọc lục bảo, sao đêm và pháo hoa 3D rực rỡ',
    swatchHex: '#10b981',
    zenithHex: '#040812',
    midSkyHex: '#081b28',
    horizonHex: '#0e363c',
    nadirHex: '#03060d',
    fogHex: '#06121d',
    fogDensity: 0.012,
    sunHex: '#6ee7b7',
    sunIntensity: 1.25,
    sunDirection: [16, 18, 12],
    hemiSkyHex: '#34d399',
    hemiGroundHex: '#060c18',
    hemiIntensity: 0.78,
    rimHex: '#facc15',
    rimIntensity: 1.1,
    waterDeepHex: '#040b15',
    waterShallowHex: '#08333a',
    waterFresnelHex: '#34d399',
    showStars: true,
    showAurora: true,
    showSkyLanterns: false,
  },
  {
    id: 'misty_dawn',
    label: 'Bình minh Sương Sớm',
    caption: 'Sương mai bảng lảng, tia nắng hồng nhạt xuyên qua vòm tre',
    swatchHex: '#f9a8d4',
    optionalSkyFile: 'sky/sky-mist.webp',
    zenithHex: '#1d2b49',
    midSkyHex: '#5c4b6e',
    horizonHex: '#f4bfa8',
    nadirHex: '#152232',
    fogHex: '#463f57',
    fogDensity: 0.0135,
    sunHex: '#ffe1c6',
    sunIntensity: 1.85,
    sunDirection: [24, 9, -16],
    hemiSkyHex: '#fbcfe8',
    hemiGroundHex: '#1c3140',
    hemiIntensity: 1.05,
    rimHex: '#67e8f9',
    rimIntensity: 0.75,
    waterDeepHex: '#12293a',
    waterShallowHex: '#256c75',
    waterFresnelHex: '#f8d2bc',
    showStars: false,
    showAurora: false,
    showSkyLanterns: false,
  },
  {
    id: 'vibrant_day',
    label: 'Ban ngày Rực Rỡ',
    caption: 'Trời xanh trong trẻo và làn nước Vịnh Di Sản ngọc bích',
    swatchHex: '#38bdf8',
    optionalSkyFile: 'sky/sky-day.webp',
    zenithHex: '#1d4ed8',
    midSkyHex: '#38bdf8',
    horizonHex: '#bae6fd',
    nadirHex: '#0e3c4c',
    fogHex: '#7cc5e6',
    fogDensity: 0.0085,
    sunHex: '#fffbeb',
    sunIntensity: 2.35,
    sunDirection: [18, 26, 14],
    hemiSkyHex: '#e0f2fe',
    hemiGroundHex: '#134e4a',
    hemiIntensity: 1.15,
    rimHex: '#fde047',
    rimIntensity: 0.65,
    waterDeepHex: '#0a4861',
    waterShallowHex: '#10b981',
    waterFresnelHex: '#bae6fd',
    showStars: false,
    showAurora: false,
    showSkyLanterns: false,
  },
  {
    id: 'sky_lantern_festival',
    label: 'Đêm Lễ Hội Đèn Trời',
    caption: 'Đèn trời vàng rực bay lên hòa cùng màn pháo hoa 3D lễ hội',
    swatchHex: '#facc15',
    zenithHex: '#070a1b',
    midSkyHex: '#161b3a',
    horizonHex: '#40263a',
    nadirHex: '#050812',
    fogHex: '#14152b',
    fogDensity: 0.0115,
    sunHex: '#fcd34d',
    sunIntensity: 1.45,
    sunDirection: [-14, 15, 16],
    hemiSkyHex: '#f59e0b',
    hemiGroundHex: '#091020',
    hemiIntensity: 0.82,
    rimHex: '#f97316',
    rimIntensity: 1.05,
    waterDeepHex: '#070c1c',
    waterShallowHex: '#1c2b3d',
    waterFresnelHex: '#fbbf24',
    showStars: true,
    showAurora: false,
    showSkyLanterns: true,
  },
];

export const SKY_PRESET_MAP: Record<SkyPresetId, SkyPresetConfig> = SKY_PRESETS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SkyPresetId, SkyPresetConfig>,
);

export const WEATHER_MODES: Array<{ id: WeatherMode; label: string; caption: string }> = [
  { id: 'clear', label: 'Quang đãng', caption: 'Bầu không khí trong trẻo, tầm nhìn xa' },
  { id: 'light_rain', label: 'Mưa nhẹ', caption: 'Mưa phùn nhẹ cùng vòng gợn trên mặt nước' },
  { id: 'petals', label: 'Hoa rơi', caption: 'Cánh mai vàng & hoa đào bay theo chiều gió' },
  { id: 'fireflies', label: 'Đom đóm', caption: 'Ánh đom đóm vàng ấm lập lòe quanh vườn tre' },
];

export const SPACE_THEMES: Array<{
  id: SpaceThemeId;
  label: string;
  caption: string;
}> = [
  {
    id: 'heritage_bay',
    label: 'Vịnh Di Sản',
    caption: 'Mặt vịnh ngọc bích, dãy núi đá vôi Karst và bến thuyền gỗ',
  },
  {
    id: 'night_mirror',
    label: 'Đảo Gương Đêm',
    caption: 'Mặt nước hắc diện thạch phẳng lặng soi bóng ánh sáng neon',
  },
  {
    id: 'concert_arena',
    label: 'Concert Arena',
    caption: 'Sân khấu phản chiếu cùng chùm đèn moving-head theo nhịp nhạc',
  },
  {
    id: 'tropical_garden',
    label: 'Vườn Chill Nhiệt Đới',
    caption: 'Bồn hoa rực rỡ, rặng tre xanh đung đưa và hồ cá Koi ấm áp',
  },
];

export const HUB_VARIANTS: Array<{ id: HubVariantId; label: string }> = [
  { id: 'x_gate_vinyl', label: 'Cổng X & Đĩa than' },
  { id: 'xone_music_drone', label: 'XONE Music & Drone bay' },
  { id: 'lotus_drum', label: 'Đài Hoa Sen & Trống Đồng' },
];

export const B2B_VARIANTS: Array<{ id: B2bVariantId; label: string }> = [
  { id: 'cafe_acoustic', label: 'Quán Cafe Acoustic' },
  { id: 'grand_piano_lounge', label: 'Grand Piano Lounge' },
  { id: 'bar_dj_club', label: 'Bar / DJ Club' },
  { id: 'spa_lanterns', label: 'Spa Thiền & Đèn Lồng' },
];

export const HERITAGE_VARIANTS: Array<{ id: HeritageVariantId; label: string }> = [
  { id: 'drum_stilt_house', label: 'Trống Đồng & Nhà Sàn' },
  { id: 'lantern_dragon_festival', label: 'Lễ Hội Đèn Lồng & Rồng' },
  { id: 'spring_blossom_garden', label: 'Vườn Xuân Mai Đào' },
];

export const CREATURE_PACKS: Array<{ id: CreaturePackId; label: string }> = [
  { id: 'lac_koi', label: 'Chim Lạc & Cá Koi' },
  { id: 'phoenix_qilin', label: 'Phượng Hoàng & Kỳ Lân' },
  { id: 'turtle_butterflies', label: 'Rùa Thần & Bướm Hoa' },
  { id: 'all', label: 'Bật tất cả' },
];

export const CAMERA_ANGLE_PRESETS: Array<{
  id: CameraAnglePresetId;
  label: string;
  caption: string;
}> = [
  { id: 'flycam_overview', label: 'Toàn cảnh Flycam', caption: 'Góc cao bao quát cả 5 quảng trường' },
  { id: 'heroic_low', label: 'Góc thấp Hùng vĩ', caption: 'Ngước nhìn Cổng X, vòm tre và bầu trời' },
  { id: 'water_skim', label: 'Sát mặt nước', caption: 'Phản chiếu ánh đèn và đàn cá Koi ven bến' },
  { id: 'island_walk', label: 'Dạo bước trên đảo', caption: 'Góc mắt người đi dạo giữa các phân khu' },
];

export interface QuickMoodPreset {
  id: 'hoang_hon_di_san' | 'dem_concert_xone' | 'sang_cafe_yen_binh' | 'le_hoi_den_troi';
  label: string;
  swatchHex: string;
  patch: Partial<WorldCustomizationState>;
  triggerFireworks?: boolean;
}

export const QUICK_MOOD_PRESETS: QuickMoodPreset[] = [
  {
    id: 'hoang_hon_di_san',
    label: 'Hoàng Hôn Di Sản',
    swatchHex: '#f59e0b',
    patch: {
      skyPreset: 'dong_son_sunset',
      spaceTheme: 'heritage_bay',
      heritageVariant: 'drum_stilt_house',
      weatherMode: 'fireflies',
      bloomEnabled: true,
      dayNightCycleEnabled: false,
    },
  },
  {
    id: 'dem_concert_xone',
    label: 'Đêm Concert XONE',
    swatchHex: '#10b981',
    patch: {
      skyPreset: 'xone_aurora_night',
      spaceTheme: 'concert_arena',
      hubVariant: 'x_gate_vinyl',
      weatherMode: 'clear',
      stageBeamsEnabled: true,
      bloomEnabled: true,
      dayNightCycleEnabled: false,
    },
    triggerFireworks: true,
  },
  {
    id: 'sang_cafe_yen_binh',
    label: 'Sáng Cafe Yên Bình',
    swatchHex: '#f9a8d4',
    patch: {
      skyPreset: 'misty_dawn',
      spaceTheme: 'tropical_garden',
      b2bVariant: 'cafe_acoustic',
      weatherMode: 'petals',
      windStrength: 0.4,
      dayNightCycleEnabled: false,
    },
  },
  {
    id: 'le_hoi_den_troi',
    label: 'Lễ Hội Đèn Trời',
    swatchHex: '#facc15',
    patch: {
      skyPreset: 'sky_lantern_festival',
      spaceTheme: 'heritage_bay',
      heritageVariant: 'lantern_dragon_festival',
      weatherMode: 'fireflies',
      bloomEnabled: true,
      dayNightCycleEnabled: false,
    },
    triggerFireworks: true,
  },
];

export const WIND_DIRECTION_COMPASS: Array<{
  deg: number;
  shortLabel: string;
  fullLabel: string;
}> = [
  { deg: 0, shortLabel: 'B', fullLabel: 'Bắc' },
  { deg: 45, shortLabel: 'ĐB', fullLabel: 'Đông Bắc' },
  { deg: 90, shortLabel: 'Đ', fullLabel: 'Đông' },
  { deg: 135, shortLabel: 'ĐN', fullLabel: 'Đông Nam' },
  { deg: 180, shortLabel: 'N', fullLabel: 'Nam' },
  { deg: 225, shortLabel: 'TN', fullLabel: 'Tây Nam' },
  { deg: 270, shortLabel: 'T', fullLabel: 'Tây' },
  { deg: 315, shortLabel: 'TB', fullLabel: 'Tây Bắc' },
];

export function getVietnameseCompassLabel(deg: number): string {
  const normalized = ((deg % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return WIND_DIRECTION_COMPASS[idx]?.fullLabel ?? 'Đông Bắc';
}

export interface WaveStatePreset {
  id: 'calm_mirror' | 'gentle_bay' | 'lively_swell';
  label: string;
  caption: string;
  waveSpeed: number;
  waveAmplitude: number;
}

export const WAVE_STATE_PRESETS: WaveStatePreset[] = [
  {
    id: 'calm_mirror',
    label: 'Mặt gương',
    caption: 'Phản chiếu tối đa',
    waveSpeed: 0.35,
    waveAmplitude: 0.25,
  },
  {
    id: 'gentle_bay',
    label: 'Sóng vịnh êm',
    caption: 'Cân bằng tự nhiên',
    waveSpeed: 1.0,
    waveAmplitude: 1.0,
  },
  {
    id: 'lively_swell',
    label: 'Biển động',
    caption: 'Gợn sóng & lấp lánh',
    waveSpeed: 1.75,
    waveAmplitude: 1.7,
  },
];

export function getVietnameseWaveStateLabel(speed: number, amplitude: number): string {
  if (amplitude <= 0.45 && speed <= 0.65) return 'Phẳng lặng · Gương soi';
  if (amplitude <= 0.55) return 'Gợn lăn tăn · Phản chiếu trong';
  if (amplitude >= 1.5 || speed >= 1.6) return 'Sóng lớn · Lấp lánh mạnh';
  if (amplitude >= 1.15 || speed >= 1.25) return 'Sóng vịnh rộn ràng';
  return 'Sóng vịnh êm · Tiêu chuẩn';
}

export const DEFAULT_WORLD_CUSTOMIZATION: WorldCustomizationState = {
  skyPreset: 'dong_son_sunset',
  weatherMode: 'fireflies',
  windStrength: 0.45,
  windDirectionDeg: 45,
  waveSpeed: 1.0,
  waveAmplitude: 1.0,
  spaceTheme: 'heritage_bay',
  hubVariant: 'x_gate_vinyl',
  b2bVariant: 'cafe_acoustic',
  heritageVariant: 'drum_stilt_house',
  creaturePack: 'all',
  bloomEnabled: true,
  stageBeamsEnabled: true,
  waterAnimationEnabled: true,
  autoRotateEnabled: true,
  dayNightCycleEnabled: false,
};

export const EXPLORE_PREFS_STORAGE_KEY = 'xone_explore_prefs_v2';

export interface PersistedExplorePrefs {
  skyPreset?: SkyPresetId;
  spaceTheme?: SpaceThemeId;
  bloomEnabled?: boolean;
  perfMode?: PerfMode;
}

const VALID_SKY_IDS = new Set<string>(SKY_PRESETS.map((s) => s.id));
const VALID_SPACE_IDS = new Set<string>(SPACE_THEMES.map((s) => s.id));
const VALID_PERF_MODES = new Set<string>(['auto', 'high', 'battery_saver']);

export function loadExplorePrefs(): PersistedExplorePrefs {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(EXPLORE_PREFS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const prefs: PersistedExplorePrefs = {};
    if (typeof parsed.skyPreset === 'string' && VALID_SKY_IDS.has(parsed.skyPreset)) {
      prefs.skyPreset = parsed.skyPreset as SkyPresetId;
    }
    if (typeof parsed.spaceTheme === 'string' && VALID_SPACE_IDS.has(parsed.spaceTheme)) {
      prefs.spaceTheme = parsed.spaceTheme as SpaceThemeId;
    }
    if (typeof parsed.bloomEnabled === 'boolean') {
      prefs.bloomEnabled = parsed.bloomEnabled;
    }
    if (typeof parsed.perfMode === 'string' && VALID_PERF_MODES.has(parsed.perfMode)) {
      prefs.perfMode = parsed.perfMode as PerfMode;
    }
    return prefs;
  } catch {
    return {};
  }
}

export function saveExplorePrefs(prefs: PersistedExplorePrefs): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const safePayload: PersistedExplorePrefs = {
      skyPreset: prefs.skyPreset,
      spaceTheme: prefs.spaceTheme,
      bloomEnabled: prefs.bloomEnabled,
      perfMode: prefs.perfMode,
    };
    window.localStorage.setItem(EXPLORE_PREFS_STORAGE_KEY, JSON.stringify(safePayload));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function mapIndustryToB2bVariant(slug: B2bIndustrySlug): B2bVariantId {
  switch (slug) {
    case 'bar-pub':
    case 'gym':
      return 'bar_dj_club';
    case 'nha-hang':
    case 'khach-san':
    case 'mice-su-kien':
    case 'gallery-bao-tang':
      return 'grand_piano_lounge';
    case 'spa':
      return 'spa_lanterns';
    default:
      return 'cafe_acoustic';
  }
}

export function mapTimeOfDayToSkyPreset(slot: TimeOfDaySlot): SkyPresetId {
  switch (slot) {
    case '07:00':
      return 'misty_dawn';
    case '12:00':
      return 'vibrant_day';
    case '16:00':
      return 'dong_son_sunset';
    case '20:00':
      return 'xone_aurora_night';
  }
}
