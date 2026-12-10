import { useState } from 'react';
import {
  Camera,
  CloudSun,
  Compass,
  Download,
  Flame,
  Gauge,
  Keyboard,
  Layers,
  Navigation,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  SunMoon,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import type {
  CameraAnglePresetId,
  PerfMode,
  WorldCustomizationState,
} from '../core/types';
import {
  B2B_VARIANTS,
  CAMERA_ANGLE_PRESETS,
  CREATURE_PACKS,
  DEFAULT_WORLD_CUSTOMIZATION,
  HERITAGE_VARIANTS,
  HUB_VARIANTS,
  QUICK_MOOD_PRESETS,
  SKY_PRESETS,
  SPACE_THEMES,
  WAVE_STATE_PRESETS,
  WEATHER_MODES,
  WIND_DIRECTION_COMPASS,
  getVietnameseCompassLabel,
  getVietnameseWaveStateLabel,
  type QuickMoodPreset,
} from '../core/worldPresets';

function buildWavePreviewPath(speed: number, amplitude: number, phaseOffset: number): string {
  const width = 220;
  const midY = 18;
  const cycles = 1.6 + speed * 1.45;
  const peak = 2.2 + amplitude * 6.2;
  const points: string[] = [];
  for (let i = 0; i <= 44; i += 1) {
    const t = i / 44;
    const x = (t * width).toFixed(1);
    const y = (midY + Math.sin(t * Math.PI * 2 * cycles + phaseOffset) * peak).toFixed(1);
    points.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
  }
  return points.join(' ');
}

type CustomizerTab = 'sky' | 'space' | 'objects' | 'camera';

interface WorldCustomizerDrawerProps {
  isOpen: boolean;
  customization: WorldCustomizationState;
  activeCameraAngle: CameraAnglePresetId | null;
  perfMode: PerfMode;
  onClose: () => void;
  onUpdateCustomization: (patch: Partial<WorldCustomizationState>) => void;
  onApplyQuickMood: (preset: QuickMoodPreset) => void;
  onLaunchFireworks: () => void;
  onResetCustomization: () => void;
  onSelectCameraAngle: (angleId: CameraAnglePresetId) => void;
  onPerfModeChange: (mode: PerfMode) => void;
  onCaptureSnapshot: () => void;
}

const TABS: Array<{ id: CustomizerTab; label: string; icon: typeof CloudSun }> = [
  { id: 'sky', label: 'Bầu trời', icon: CloudSun },
  { id: 'space', label: 'Không gian', icon: Compass },
  { id: 'objects', label: 'Vật thể', icon: Layers },
  { id: 'camera', label: 'Máy quay', icon: Camera },
];

const PERF_OPTIONS: Array<{ value: PerfMode; label: string; hint: string }> = [
  { value: 'auto', label: 'Tự động', hint: 'Cân bằng mượt & đẹp' },
  { value: 'high', label: 'Cao', hint: 'Độ nét cao + Bloom' },
  { value: 'battery_saver', label: 'Tiết kiệm pin', hint: 'Giới hạn 30fps, tắt Bloom' },
];

export function WorldCustomizerDrawer({
  isOpen,
  customization,
  activeCameraAngle,
  perfMode,
  onClose,
  onUpdateCustomization,
  onApplyQuickMood,
  onLaunchFireworks,
  onResetCustomization,
  onSelectCameraAngle,
  onPerfModeChange,
  onCaptureSnapshot,
}: WorldCustomizerDrawerProps) {
  const [activeTab, setActiveTab] = useState<CustomizerTab>('sky');

  if (!isOpen) return null;

  const windPercent = Math.round(customization.windStrength * 100);
  const windDeg = Math.round(((customization.windDirectionDeg % 360) + 360) % 360);
  const windCompassLabel = getVietnameseCompassLabel(windDeg);
  const waveSpeedVal = Number(customization.waveSpeed.toFixed(2));
  const waveAmplitudeVal = Number(customization.waveAmplitude.toFixed(2));
  const waveFrequencyHz = (0.35 + waveSpeedVal * 0.5).toFixed(2);
  const waveHeightCm = Math.round(waveAmplitudeVal * 19);
  const waveStateLabel = getVietnameseWaveStateLabel(waveSpeedVal, waveAmplitudeVal);
  const primaryWavePath = buildWavePreviewPath(waveSpeedVal, waveAmplitudeVal, 0);
  const secondaryWavePath = buildWavePreviewPath(
    waveSpeedVal * 1.18,
    waveAmplitudeVal * 0.62,
    1.35,
  );
  const stepWaveValue = (field: 'waveSpeed' | 'waveAmplitude', deltaStep: number) => {
    const current = field === 'waveSpeed' ? waveSpeedVal : waveAmplitudeVal;
    const next = Math.min(2.0, Math.max(0.2, Math.round((current + deltaStep) * 20) / 20));
    onUpdateCustomization({ [field]: next });
  };
  const isDefault =
    customization.skyPreset === DEFAULT_WORLD_CUSTOMIZATION.skyPreset &&
    customization.weatherMode === DEFAULT_WORLD_CUSTOMIZATION.weatherMode &&
    Math.abs(customization.windStrength - DEFAULT_WORLD_CUSTOMIZATION.windStrength) < 0.01 &&
    Math.abs(customization.windDirectionDeg - DEFAULT_WORLD_CUSTOMIZATION.windDirectionDeg) < 1 &&
    Math.abs(customization.waveSpeed - DEFAULT_WORLD_CUSTOMIZATION.waveSpeed) < 0.02 &&
    Math.abs(customization.waveAmplitude - DEFAULT_WORLD_CUSTOMIZATION.waveAmplitude) < 0.02 &&
    customization.spaceTheme === DEFAULT_WORLD_CUSTOMIZATION.spaceTheme &&
    customization.hubVariant === DEFAULT_WORLD_CUSTOMIZATION.hubVariant &&
    customization.b2bVariant === DEFAULT_WORLD_CUSTOMIZATION.b2bVariant &&
    customization.heritageVariant === DEFAULT_WORLD_CUSTOMIZATION.heritageVariant &&
    customization.creaturePack === DEFAULT_WORLD_CUSTOMIZATION.creaturePack &&
    customization.bloomEnabled === DEFAULT_WORLD_CUSTOMIZATION.bloomEnabled &&
    customization.stageBeamsEnabled === DEFAULT_WORLD_CUSTOMIZATION.stageBeamsEnabled &&
    customization.waterAnimationEnabled === DEFAULT_WORLD_CUSTOMIZATION.waterAnimationEnabled &&
    customization.autoRotateEnabled === DEFAULT_WORLD_CUSTOMIZATION.autoRotateEnabled &&
    customization.dayNightCycleEnabled === DEFAULT_WORLD_CUSTOMIZATION.dayNightCycleEnabled;

  return (
    <aside
      aria-label="Xưởng Tùy Chỉnh Thế Giới 3D"
      className="pointer-events-auto fixed inset-x-3 bottom-[86px] z-20 flex max-h-[66vh] flex-col overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#0b1320]/92 shadow-2xl sm:inset-x-auto sm:bottom-[86px] sm:left-4 sm:top-[76px] sm:max-h-none sm:w-[332px]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-white">Tùy chỉnh Không gian 3D</h2>
            <p className="truncate text-[11px] text-slate-400">
              Bầu trời, thời tiết, sinh vật & máy quay
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-emerald-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-emerald-400"
          aria-label="Đóng bảng tùy chỉnh 3D"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick 1-Tap Scene Mood Presets */}
      <div className="border-b border-slate-800/80 bg-[#08101c]/80 px-3.5 py-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Chủ đề nhanh 1 chạm
          </span>
          <span className="font-mono-num text-[10px] text-emerald-400">4 bối cảnh</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {QUICK_MOOD_PRESETS.map((preset) => {
            const isActive =
              customization.skyPreset === preset.patch.skyPreset &&
              customization.spaceTheme === preset.patch.spaceTheme;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyQuickMood(preset)}
                className={`flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                  isActive
                    ? 'border-emerald-400/65 bg-emerald-500/18 text-white'
                    : 'border-slate-800/90 bg-slate-900/65 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/30"
                  style={{ backgroundColor: preset.swatchHex }}
                  aria-hidden="true"
                />
                <span className="truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Tabs */}
      <div
        className="grid grid-cols-4 gap-1 border-b border-slate-800/80 bg-[#070d16]/70 p-1.5"
        role="tablist"
        aria-label="Danh mục tùy chỉnh thế giới 3D"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[40px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                active
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 border border-transparent hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Tab Content */}
      <div className="xone-scroll flex-1 space-y-4 overflow-y-auto px-4 py-3.5 pb-6">
        {/* TAB 1: Sky & Weather */}
        {activeTab === 'sky' && (
          <>
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Bầu trời & Ánh sáng phản chiếu
                </h3>
                <span className="font-mono-num text-[10px] text-emerald-400">5 bối cảnh</span>
              </div>
              <div className="space-y-1.5">
                {SKY_PRESETS.map((sky) => {
                  const active = customization.skyPreset === sky.id;
                  return (
                    <button
                      key={sky.id}
                      type="button"
                      onClick={() => onUpdateCustomization({ skyPreset: sky.id })}
                      className={`flex w-full min-h-[46px] items-start gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-emerald-400/65 bg-emerald-500/15 text-white'
                          : 'border-slate-800/90 bg-slate-900/55 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <span
                        className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                        style={{ backgroundColor: sky.swatchHex }}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold leading-tight">
                          {sky.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-slate-400">
                          {sky.caption}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Thời tiết & Hiệu ứng khí quyển
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {WEATHER_MODES.map((w) => {
                  const active = customization.weatherMode === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onUpdateCustomization({ weatherMode: w.id })}
                      className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-amber-300/65 bg-amber-400/15 text-amber-100'
                          : 'border-slate-800/90 bg-slate-900/55 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{w.label}</span>
                      <span className="mt-0.5 block text-[10px] leading-tight text-slate-400">
                        {w.caption}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl border border-slate-800/90 bg-slate-900/55 p-3">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="xone-wind-slider"
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-200"
                >
                  <Wind className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Cường độ gió (rặng tre & cánh hoa)</span>
                </label>
                <span className="font-mono-num text-xs font-semibold text-emerald-300">
                  {windPercent}%
                </span>
              </div>
              <input
                id="xone-wind-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                value={windPercent}
                onChange={(e) =>
                  onUpdateCustomization({ windStrength: Number(e.target.value) / 100 })
                }
                className="mt-2.5 h-2 w-full cursor-pointer accent-emerald-400"
              />
              <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                <span>Lặng gió</span>
                <span>Gió nhẹ</span>
                <span>Gió vịnh mạnh</span>
              </div>
            </section>

            {/* Detailed Wind Direction (8-point compass + 0–360° slider) */}
            <section className="space-y-2.5 rounded-xl border border-slate-800/90 bg-slate-900/55 p-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label
                  htmlFor="xone-wind-dir-slider"
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-200"
                >
                  <Navigation
                    className="h-3.5 w-3.5 text-emerald-400 transition-transform duration-150"
                    style={{ transform: `rotate(${windDeg}deg)` }}
                  />
                  <span>Hướng gió thổi</span>
                </label>
                <span className="font-mono-num text-[11px] font-semibold text-emerald-300">
                  {windDeg}° · {windCompassLabel}
                </span>
              </div>

              <div
                className="grid grid-cols-4 gap-1"
                role="group"
                aria-label="Chọn nhanh 8 hướng gió"
              >
                {WIND_DIRECTION_COMPASS.map((point) => {
                  const isMatch =
                    Math.min(
                      Math.abs(windDeg - point.deg),
                      360 - Math.abs(windDeg - point.deg),
                    ) <= 12;
                  return (
                    <button
                      key={point.deg}
                      type="button"
                      onClick={() => onUpdateCustomization({ windDirectionDeg: point.deg })}
                      title={`Hướng ${point.fullLabel} (${point.deg}°)`}
                      className={`min-h-[32px] rounded-lg border px-1.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        isMatch
                          ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                          : 'border-slate-800/90 bg-[#070d16]/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {point.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div>
                <input
                  id="xone-wind-dir-slider"
                  type="range"
                  min={0}
                  max={360}
                  step={5}
                  value={windDeg}
                  onChange={(e) =>
                    onUpdateCustomization({ windDirectionDeg: Number(e.target.value) })
                  }
                  className="h-2 w-full cursor-pointer accent-emerald-400"
                />
                <div className="mt-1 flex justify-between font-mono-num text-[10px] text-slate-500">
                  <span>0° Bắc</span>
                  <span>90° Đông</span>
                  <span>180° Nam</span>
                  <span>270° Tây</span>
                </div>
              </div>
            </section>

            {/* Detailed Water Wave Speed & Wave Amplitude Controls */}
            <section className="space-y-3 rounded-xl border border-emerald-500/25 bg-slate-900/65 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  <Waves className="h-3.5 w-3.5 text-amber-300" />
                  <span>Sóng nước & Phản chiếu vịnh</span>
                </div>
                <span className="text-[10px] font-medium text-emerald-300">{waveStateLabel}</span>
              </div>

              {/* 1-Tap Sea State Presets */}
              <div
                className="grid grid-cols-3 gap-1"
                role="group"
                aria-label="Chọn nhanh trạng thái sóng mặt vịnh"
              >
                {WAVE_STATE_PRESETS.map((preset) => {
                  const active =
                    Math.abs(waveSpeedVal - preset.waveSpeed) <= 0.08 &&
                    Math.abs(waveAmplitudeVal - preset.waveAmplitude) <= 0.08;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        onUpdateCustomization({
                          waveSpeed: preset.waveSpeed,
                          waveAmplitude: preset.waveAmplitude,
                          waterAnimationEnabled: true,
                        })
                      }
                      title={preset.caption}
                      className={`min-h-[34px] rounded-lg border px-1.5 py-1 text-center text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-amber-300/70 bg-amber-400/18 text-amber-100'
                          : 'border-slate-800/90 bg-[#070d16]/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Live Wave Profile Preview SVG */}
              <div className="overflow-hidden rounded-lg border border-slate-800/80 bg-[#070d16]/80 px-2 py-1">
                <svg
                  viewBox="0 0 220 36"
                  className="h-7 w-full"
                  role="img"
                  aria-label={`Biểu đồ sóng: tốc độ ${waveSpeedVal.toFixed(2)} lần, biên độ ${waveHeightCm} cm`}
                >
                  <line
                    x1="0"
                    y1="18"
                    x2="220"
                    y2="18"
                    stroke="rgba(148,163,184,0.18)"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <path
                    d={secondaryWavePath}
                    fill="none"
                    stroke="rgba(250,204,21,0.45)"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                  <path
                    d={primaryWavePath}
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {!customization.waterAnimationEnabled && (
                <button
                  type="button"
                  onClick={() => onUpdateCustomization({ waterAnimationEnabled: true })}
                  className="w-full rounded-lg border border-amber-400/40 bg-amber-500/12 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
                >
                  Đang tạm dừng sóng nước · Nhấn để bật lại
                </button>
              )}

              {/* Slider 1: Detailed Wave Speed */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor="xone-wave-speed-slider" className="font-semibold text-slate-200">
                    Tốc độ sóng nước
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepWaveValue('waveSpeed', -0.1)}
                      aria-label="Giảm tốc độ sóng"
                      className="inline-flex h-5 w-5 items-center justify-center rounded border border-slate-700/80 bg-slate-900 text-xs font-bold text-slate-300 hover:border-amber-400/60 hover:text-white"
                    >
                      −
                    </button>
                    <span className="min-w-[82px] text-right font-mono-num text-[11px] font-semibold text-amber-300">
                      {waveSpeedVal.toFixed(2)}× · {waveFrequencyHz} Hz
                    </span>
                    <button
                      type="button"
                      onClick={() => stepWaveValue('waveSpeed', 0.1)}
                      aria-label="Tăng tốc độ sóng"
                      className="inline-flex h-5 w-5 items-center justify-center rounded border border-slate-700/80 bg-slate-900 text-xs font-bold text-slate-300 hover:border-amber-400/60 hover:text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id="xone-wave-speed-slider"
                  type="range"
                  min={20}
                  max={200}
                  step={5}
                  value={Math.round(waveSpeedVal * 100)}
                  onChange={(e) =>
                    onUpdateCustomization({ waveSpeed: Number(e.target.value) / 100 })
                  }
                  className="h-2 w-full cursor-pointer accent-amber-400"
                />
                <div className="flex justify-between font-mono-num text-[10px] text-slate-500">
                  <span>Êm ả (0.20×)</span>
                  <span>Tiêu chuẩn (1.00×)</span>
                  <span>Nhanh (2.00×)</span>
                </div>
              </div>

              {/* Slider 2: Detailed Wave Amplitude */}
              <div className="space-y-1.5 border-t border-slate-800/80 pt-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label
                    htmlFor="xone-wave-amplitude-slider"
                    className="font-semibold text-slate-200"
                  >
                    Biên độ dao động sóng
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepWaveValue('waveAmplitude', -0.1)}
                      aria-label="Giảm biên độ dao động sóng"
                      className="inline-flex h-5 w-5 items-center justify-center rounded border border-slate-700/80 bg-slate-900 text-xs font-bold text-slate-300 hover:border-emerald-400/60 hover:text-white"
                    >
                      −
                    </button>
                    <span className="min-w-[82px] text-right font-mono-num text-[11px] font-semibold text-emerald-300">
                      {waveAmplitudeVal.toFixed(2)}× · ~{waveHeightCm} cm
                    </span>
                    <button
                      type="button"
                      onClick={() => stepWaveValue('waveAmplitude', 0.1)}
                      aria-label="Tăng biên độ dao động sóng"
                      className="inline-flex h-5 w-5 items-center justify-center rounded border border-slate-700/80 bg-slate-900 text-xs font-bold text-slate-300 hover:border-emerald-400/60 hover:text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id="xone-wave-amplitude-slider"
                  type="range"
                  min={20}
                  max={200}
                  step={5}
                  value={Math.round(waveAmplitudeVal * 100)}
                  onChange={(e) =>
                    onUpdateCustomization({ waveAmplitude: Number(e.target.value) / 100 })
                  }
                  className="h-2 w-full cursor-pointer accent-emerald-400"
                />
                <div className="flex justify-between font-mono-num text-[10px] text-slate-500">
                  <span>Phẳng lặng (0.20×)</span>
                  <span>Tiêu chuẩn (1.00×)</span>
                  <span>Sóng lớn (2.00×)</span>
                </div>
              </div>
            </section>

            <section>
              <button
                type="button"
                role="switch"
                aria-checked={customization.dayNightCycleEnabled}
                onClick={() =>
                  onUpdateCustomization({
                    dayNightCycleEnabled: !customization.dayNightCycleEnabled,
                  })
                }
                className="flex w-full min-h-[48px] items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-900/55 px-3 py-2 text-left transition-colors hover:border-slate-700 focus-visible:outline-2 focus-visible:outline-emerald-400"
              >
                <span className="flex min-w-0 items-start gap-2">
                  <SunMoon className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-100">
                      Tự chuyển ngày–đêm
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      Quỹ đạo mặt trời và sắc độ ánh sáng dịch chuyển êm ái
                    </span>
                  </span>
                </span>
                <span
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                    customization.dayNightCycleEnabled
                      ? 'border-amber-300/70 bg-amber-400/35'
                      : 'border-slate-700 bg-slate-800'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                      customization.dayNightCycleEnabled
                        ? 'translate-x-4 bg-amber-300'
                        : 'translate-x-0.5 bg-slate-400'
                    }`}
                  />
                </span>
              </button>
            </section>
          </>
        )}

        {/* TAB 2: Space Theme */}
        {activeTab === 'space' && (
          <>
            <section className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Chủ đề Địa hình & Mặt vịnh
              </h3>
              <div className="space-y-2">
                {SPACE_THEMES.map((theme) => {
                  const active = customization.spaceTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onUpdateCustomization({ spaceTheme: theme.id })}
                      className={`w-full min-h-[54px] rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-emerald-400/70 bg-emerald-500/15 text-white'
                          : 'border-slate-800/90 bg-slate-900/55 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{theme.label}</span>
                        {active && (
                          <span className="text-[10px] font-semibold text-emerald-300">
                            Đang dùng
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                        {theme.caption}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-100/90">
              <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>Tương tác trực tiếp trên đảo 3D</span>
              </div>
              <p className="mt-1 text-slate-300">
                Nhấp trực tiếp vào Chim Lạc, Phượng Hoàng, Kỳ Lân, Rùa Thần, Hạc Bến hoặc chạm mặt
                nước hồ sen để gọi đàn cá Koi bơi lại kèm gợn sóng vàng.
              </p>
            </div>
          </>
        )}

        {/* TAB 3: Swappable Objects & Creatures */}
        {activeTab === 'objects' && (
          <>
            <section className="space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Trung tâm Hub
              </h3>
              <div className="space-y-1.5">
                {HUB_VARIANTS.map((item) => {
                  const active = customization.hubVariant === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onUpdateCustomization({ hubVariant: item.id })}
                      className={`flex w-full min-h-[42px] items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-emerald-400/65 bg-emerald-500/15 text-emerald-100'
                          : 'border-slate-800/90 bg-slate-900/55 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <span className="text-[10px] text-emerald-300">Chọn</span>}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Không gian B2B
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {B2B_VARIANTS.map((item) => {
                  const active = customization.b2bVariant === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onUpdateCustomization({ b2bVariant: item.id })}
                      className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-emerald-400/65 bg-emerald-500/15 text-emerald-100'
                          : 'border-slate-800/90 bg-slate-900/55 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Khu Di sản Bến Trống Đồng
              </h3>
              <div className="space-y-1.5">
                {HERITAGE_VARIANTS.map((item) => {
                  const active = customization.heritageVariant === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onUpdateCustomization({ heritageVariant: item.id })}
                      className={`flex w-full min-h-[42px] items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-amber-300/65 bg-amber-400/15 text-amber-100'
                          : 'border-slate-800/90 bg-slate-900/55 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <span className="text-[10px] text-amber-300">Chọn</span>}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Sinh vật & Linh thú đồng hành
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {CREATURE_PACKS.map((pack) => {
                  const active = customization.creaturePack === pack.id;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => onUpdateCustomization({ creaturePack: pack.id })}
                      className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-amber-300/65 bg-amber-400/15 text-amber-100'
                          : 'border-slate-800/90 bg-slate-900/55 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {pack.label}
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* TAB 4: Camera, FX, Performance & HD Snapshot */}
        {activeTab === 'camera' && (
          <>
            <section className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Góc máy điện ảnh một chạm
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {CAMERA_ANGLE_PRESETS.map((angle) => {
                  const active = activeCameraAngle === angle.id;
                  return (
                    <button
                      key={angle.id}
                      type="button"
                      onClick={() => onSelectCameraAngle(angle.id)}
                      className={`min-h-[54px] rounded-xl border px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-emerald-400/65 bg-emerald-500/15 text-emerald-100'
                          : 'border-slate-800/90 bg-slate-900/55 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <span className="block text-[11px] font-semibold leading-tight">
                        {angle.label}
                      </span>
                      <span className="mt-0.5 block text-[10px] leading-tight text-slate-400">
                        {angle.caption}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Hậu kỳ & Chuyển động
              </h3>
              <div className="space-y-1.5">
                {[
                  {
                    key: 'bloomEnabled' as const,
                    label: 'Ánh sáng Bloom dịu mắt',
                    desc: 'Hào quang nhẹ trên trống đồng và đèn sân khấu',
                  },
                  {
                    key: 'stageBeamsEnabled' as const,
                    label: 'Tia đèn sân khấu',
                    desc: 'Chùm ánh sáng đồng bộ theo nhịp âm thanh',
                  },
                  {
                    key: 'waterAnimationEnabled' as const,
                    label: 'Mặt nước gợn sóng động',
                    desc: 'Phản chiếu màu trời và chuyển động thủy triều',
                  },
                  {
                    key: 'autoRotateEnabled' as const,
                    label: 'Tự xoay camera nhẹ',
                    desc: 'Quay chậm mượt quanh đảo khi không kéo chuột',
                  },
                ].map((toggle) => {
                  const checked = customization[toggle.key];
                  return (
                    <button
                      key={toggle.key}
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      onClick={() => onUpdateCustomization({ [toggle.key]: !checked })}
                      className="flex w-full min-h-[48px] items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-900/55 px-3 py-2 text-left transition-colors hover:border-slate-700 focus-visible:outline-2 focus-visible:outline-emerald-400"
                    >
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-slate-100">
                          {toggle.label}
                        </span>
                        <span className="block text-[10px] text-slate-400">{toggle.desc}</span>
                      </span>
                      <span
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                          checked
                            ? 'border-emerald-400/70 bg-emerald-500/35'
                            : 'border-slate-700 bg-slate-800'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                            checked
                              ? 'translate-x-4 bg-emerald-300'
                              : 'translate-x-0.5 bg-slate-400'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Gauge className="h-3.5 w-3.5 text-emerald-400" />
                <span>Chế độ hiệu năng đồ họa</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Chế độ hiệu năng">
                {PERF_OPTIONS.map((opt) => {
                  const active = perfMode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onPerfModeChange(opt.value)}
                      title={opt.hint}
                      className={`min-h-[44px] rounded-xl border px-2 py-1.5 text-center text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                          : 'border-slate-800/90 bg-slate-900/55 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Manual Celebratory Fireworks Trigger */}
            <section className="space-y-2">
              <button
                type="button"
                onClick={onLaunchFireworks}
                className="flex w-full min-h-[46px] items-center justify-between gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3 py-2 text-left text-xs font-bold text-amber-200 transition-colors hover:border-amber-300/75 hover:bg-amber-500/25 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <span className="inline-flex items-center gap-2">
                  <Flame className="h-4 w-4 shrink-0 text-amber-300" />
                  <span>Bắn pháo hoa 3D ngay</span>
                </span>
                <span className="rounded border border-amber-300/35 bg-amber-400/10 px-1.5 py-0.5 font-mono-num text-[10px] font-semibold text-amber-200">
                  Phím F
                </span>
              </button>

              <div className="rounded-xl border border-slate-800/80 bg-[#070d16]/75 px-3 py-2 text-[10px] leading-relaxed text-slate-400">
                <div className="mb-1 flex items-center gap-1.5 font-semibold text-slate-300">
                  <Keyboard className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Phím tắt nhanh</span>
                </div>
                <p>
                  <span className="font-mono-num text-emerald-300">1–5</span> Phân khu ·{' '}
                  <span className="font-mono-num text-emerald-300">Space</span> Nhạc ·{' '}
                  <span className="font-mono-num text-emerald-300">F</span> Pháo hoa ·{' '}
                  <span className="font-mono-num text-emerald-300">R</span> Toàn cảnh ·{' '}
                  <span className="font-mono-num text-emerald-300">H</span> Quay video
                </p>
              </div>
            </section>
          </>
        )}
      </div>

      {/* Persistent Footer: HD Snapshot + Reset */}
      <div className="flex items-center gap-2 border-t border-slate-800/80 bg-[#070d16]/85 px-4 py-3">
        <button
          type="button"
          onClick={onCaptureSnapshot}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-emerald-300"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>Chụp ảnh 3D HD (PNG)</span>
        </button>

        {!isDefault && (
          <button
            type="button"
            onClick={onResetCustomization}
            title="Khôi phục bối cảnh mặc định"
            aria-label="Khôi phục bối cảnh mặc định"
            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/80 text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>
    </aside>
  );
}
