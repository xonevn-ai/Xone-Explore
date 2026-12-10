import { ArrowUpRight, Download, Music, Play, QrCode, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  downloadCanvasAsPng,
  renderB2bSoundPlanCanvas,
} from '../../core/shareCardCanvas';
import type {
  B2bIndustrySlug,
  B2bSampleGenre,
  B2bSampleTrack,
  TimeOfDaySlot,
} from '../../core/types';
import {
  B2B_PLANS,
  B2B_SAMPLE_GENRE_FILTERS,
  B2B_SAMPLE_TRACKS,
  B2B_SPACES,
  B2B_SPACE_MAP,
  BILLING_CYCLES,
  TIME_OF_DAY_SLOTS,
  calculateB2bPricing,
  formatVnd,
} from '../../core/xoneCatalog';
import { ZoneVisualBanner } from './ZoneVisualBanner';

interface B2bSpacesPanelProps {
  industrySlug: B2bIndustrySlug;
  timeOfDay: TimeOfDaySlot;
  crowdNoiseLevel: number;
  currentBpm: number;
  isPlaying: boolean;
  onIndustryChange: (slug: B2bIndustrySlug) => void;
  onTimeOfDayChange: (slot: TimeOfDaySlot) => void;
  onCrowdNoiseChange: (level: number) => void;
  onEnsureAudioPlaying: () => void;
  onNavigateRequest: (path: string, title: string, description?: string) => void;
  onSoundPlanExported: () => void;
}

export function B2bSpacesPanel({
  industrySlug,
  timeOfDay,
  crowdNoiseLevel,
  currentBpm,
  isPlaying,
  onIndustryChange,
  onTimeOfDayChange,
  onCrowdNoiseChange,
  onEnsureAudioPlaying,
  onNavigateRequest,
  onSoundPlanExported,
}: B2bSpacesPanelProps) {
  const [locations, setLocations] = useState(2);
  const [planId, setPlanId] = useState<'co-ban' | 'tieu-chuan' | 'cao-cap'>('tieu-chuan');
  const [cycleMonths, setCycleMonths] = useState<1 | 3 | 6 | 12>(6);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<B2bSampleGenre>('all');
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);

  const segment = B2B_SPACE_MAP[industrySlug] ?? B2B_SPACE_MAP.cafe;
  const filteredSamples = useMemo(
    () =>
      selectedGenre === 'all'
        ? B2B_SAMPLE_TRACKS
        : B2B_SAMPLE_TRACKS.filter((track) => track.genre === selectedGenre),
    [selectedGenre],
  );

  const handlePlaySampleTrack = (track: B2bSampleTrack) => {
    setActiveSampleId(track.id);
    onIndustryChange(track.industrySlug);
    onTimeOfDayChange(track.timeOfDay);
    onEnsureAudioPlaying();
  };
  const activePlan = B2B_PLANS.find((p) => p.id === planId) ?? B2B_PLANS[1];
  const activeCycle =
    BILLING_CYCLES.find((c) => c.months === cycleMonths) ?? BILLING_CYCLES[2];

  const pricing = useMemo(
    () => calculateB2bPricing(locations, activePlan, activeCycle),
    [locations, activePlan, activeCycle],
  );

  const crowdPercent = Math.round(crowdNoiseLevel * 100);

  const handleExportSoundPlan = () => {
    const canvas = renderB2bSoundPlanCanvas({
      segment,
      timeOfDay,
      crowdNoisePercent: crowdPercent,
      locations,
      plan: activePlan,
      cycle: activeCycle,
      monthlyTotalVnd: pricing.monthlyAfterDiscount,
      cycleTotalVnd: pricing.cycleTotalVnd,
      savedVnd: pricing.savedVnd,
    });
    downloadCanvasAsPng(canvas, `xone-ke-hoach-am-thanh-${segment.slug}-${locations}diem.png`);
    onSoundPlanExported();
    setExportSuccess(true);
    window.setTimeout(() => setExportSuccess(false), 2400);
  };

  return (
    <div className="space-y-4">
      <ZoneVisualBanner
        src="./images/zone-b2b.jpg"
        alt="Không gian nhạc nền thương mại B2B XONE"
        badge="11 Ngành Không Gian"
        caption="Nhạc nền hợp pháp theo khung giờ cho quán cafe, nhà hàng, spa, gym…"
      />

      {/* 11 B2B Industries selector */}
      <div>
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="b2b-industry-select" className="font-semibold text-slate-200">
            Chọn 1 trong 11 ngành hàng không gian
          </label>
          <span className="font-mono-num text-emerald-400">{currentBpm} BPM</span>
        </div>

        <select
          id="b2b-industry-select"
          value={industrySlug}
          onChange={(e) => onIndustryChange(e.target.value as B2bIndustrySlug)}
          className="mt-2 w-full min-h-[44px] rounded-xl border border-emerald-500/30 bg-[#070d16] px-3 py-2 text-xs font-medium text-white outline-none focus:border-emerald-400"
        >
          {B2B_SPACES.map((space, index) => (
            <option key={space.slug} value={space.slug} className="bg-[#0b1320] text-white">
              {index + 1}. {space.name} ({space.bpmRange})
            </option>
          ))}
        </select>

        {/* Segment acoustic summary */}
        <div className="mt-2.5 rounded-xl border border-slate-800 bg-[#070d16]/85 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">{segment.name}</span>
            <span className="font-mono-num text-[11px] font-medium text-amber-300">
              {segment.bpmRange}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-300">
            {segment.genres.join(' · ')}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Nhạc cụ: {segment.instruments.join(', ')}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
            {segment.moodDirection}
          </p>

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
            {!isPlaying ? (
              <button
                type="button"
                onClick={onEnsureAudioPlaying}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Nghe thử nhịp {segment.defaultBpm} BPM</span>
              </button>
            ) : (
              <span className="text-[11px] text-slate-400">Đang phát mô phỏng trực tiếp</span>
            )}

            <button
              type="button"
              onClick={() =>
                onNavigateRequest(
                  segment.route,
                  `Giải pháp âm nhạc: ${segment.name}`,
                  `${segment.bpmRange} · ${segment.genres.join(', ')}`,
                )
              }
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-200 hover:text-emerald-300"
            >
              <span>Xem trang ngành</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Genre Filter for B2B Sample Tracks (Lo-fi, Ambient, EDM, Acoustic) */}
      <div className="rounded-xl border border-emerald-500/25 bg-[#070d16]/85 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
            <Music className="h-3.5 w-3.5 text-emerald-400" />
            <span>Lọc nhanh nhạc mẫu theo thể loại</span>
          </span>
          <span className="font-mono-num text-[10px] text-emerald-400">
            {filteredSamples.length} bản mẫu
          </span>
        </div>

        {/* Genre filter strip */}
        <div
          className="mt-2 grid grid-cols-5 gap-1"
          role="group"
          aria-label="Lọc nhạc mẫu B2B theo thể loại"
        >
          {B2B_SAMPLE_GENRE_FILTERS.map((genre) => {
            const active = selectedGenre === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => setSelectedGenre(genre.id)}
                className={`min-h-[36px] rounded-lg border px-1 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                  active
                    ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                {genre.label}
              </button>
            );
          })}
        </div>

        {/* Filtered sample track list */}
        <div className="mt-2.5 max-h-[206px] space-y-1.5 overflow-y-auto pr-0.5 xone-scroll">
          {filteredSamples.map((track) => {
            const matchedSpace = B2B_SPACE_MAP[track.industrySlug];
            const isActiveTrack =
              activeSampleId === track.id &&
              industrySlug === track.industrySlug &&
              timeOfDay === track.timeOfDay;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => handlePlaySampleTrack(track)}
                className={`flex w-full min-h-[54px] items-center justify-between gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                  isActiveTrack
                    ? 'border-emerald-400/70 bg-emerald-500/15 text-white'
                    : 'border-slate-800/90 bg-slate-900/55 text-slate-200 hover:border-emerald-500/40 hover:bg-slate-900/90'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-semibold">{track.title}</span>
                    <span className="shrink-0 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                      {track.genreLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[10px] text-slate-400">
                    {matchedSpace?.name} · {track.moodNote}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-0.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                    {isActiveTrack && isPlaying ? (
                      <>
                        <Volume2 className="h-3 w-3" />
                        <span>Đang phát</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" />
                        <span>Nghe thử</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono-num text-[10px] text-amber-300">
                    {track.bpm} BPM · {track.durationLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Time-of-Day lighting & tempo slots */}
      <div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">Ánh sáng & nhịp điệu theo khung giờ</span>
          <span className="text-[11px] text-slate-400">Đổi trực tiếp trên đảo 3D</span>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {TIME_OF_DAY_SLOTS.map((slotItem) => {
            const active = slotItem.slot === timeOfDay;
            return (
              <button
                key={slotItem.slot}
                type="button"
                onClick={() => onTimeOfDayChange(slotItem.slot)}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-1.5 py-1.5 transition-colors ${
                  active
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-white'
                    : 'border-slate-800 bg-[#070d16]/75 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className="font-mono-num text-xs font-semibold">{slotItem.slot}</span>
                <span className="text-[10px] text-slate-400">{slotItem.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Crowd Noise Ambience Slider */}
      <div className="rounded-xl border border-slate-800 bg-[#070d16]/80 p-3">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="crowd-noise-slider" className="font-medium text-slate-200">
            Mô phỏng tiếng nền khách tại quán
          </label>
          <span className="font-mono-num text-emerald-300">{crowdPercent}%</span>
        </div>
        <input
          id="crowd-noise-slider"
          type="range"
          min={0}
          max={100}
          value={crowdPercent}
          onChange={(e) => onCrowdNoiseChange(Number(e.target.value) / 100)}
          className="mt-2 h-2 w-full cursor-pointer accent-emerald-500"
        />
        <div className="mt-1 flex justify-between text-[10px] text-slate-500">
          <span>Yên tĩnh 0%</span>
          <span>Giờ cao điểm 100%</span>
        </div>
      </div>

      {/* B2B Pricing Calculator */}
      <div className="rounded-xl border border-emerald-500/25 bg-[#070d16]/90 p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white">Dự toán chi phí B2B</span>
          <span className="font-mono-num text-xs text-emerald-400">{locations} điểm bán</span>
        </div>

        <input
          type="range"
          aria-label="Số lượng điểm bán"
          min={1}
          max={20}
          value={locations}
          onChange={(e) => setLocations(Number(e.target.value))}
          className="mt-2 h-2 w-full cursor-pointer accent-emerald-500"
        />

        {/* 3 Plans */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {B2B_PLANS.map((plan) => {
            const active = plan.id === planId;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setPlanId(plan.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg border px-2 py-1.5 text-center transition-colors ${
                  active
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-white'
                    : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className="text-[11px] font-semibold">{plan.name}</span>
                <span className="font-mono-num text-[11px] text-emerald-300">
                  {plan.priceLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* 4 Billing Cycles */}
        <div className="mt-2 grid grid-cols-4 gap-1">
          {BILLING_CYCLES.map((cycle) => {
            const active = cycle.months === cycleMonths;
            return (
              <button
                key={cycle.months}
                type="button"
                onClick={() => setCycleMonths(cycle.months)}
                className={`min-h-[38px] rounded-lg border px-1 py-1 text-center transition-colors ${
                  active
                    ? 'border-amber-400/55 bg-amber-400/15 text-amber-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="text-[11px] font-medium">{cycle.label}</div>
                <div className="font-mono-num text-[10px]">
                  {cycle.discountPercent > 0 ? `-${cycle.discountPercent}%` : '0%'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-baseline justify-between border-t border-slate-800 pt-2.5">
          <div>
            <div className="text-[11px] text-slate-400">Tổng chu kỳ {activeCycle.label}</div>
            <div className="font-mono-num text-lg font-bold text-emerald-400">
              {formatVnd(pricing.cycleTotalVnd)}
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono-num text-xs text-slate-200">
              {formatVnd(pricing.monthlyAfterDiscount)}/tháng
            </div>
            {pricing.savedVnd > 0 && (
              <div className="font-mono-num text-[11px] text-amber-300">
                Tiết kiệm {formatVnd(pricing.savedVnd)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sample Non-Exclusive Legal QR Card */}
      <div className="flex items-center gap-3 rounded-xl border border-amber-400/25 bg-amber-400/6 p-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-amber-400/35 bg-[#070d16] text-amber-300">
          <QrCode className="h-7 w-7" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-amber-200">
            Giấy phép sử dụng KHÔNG độc quyền mẫu
          </div>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
            Mỗi điểm bán có mã QR đối chiếu phạm vi phát nhạc nền thương mại KHÔNG độc quyền, thể
            hiện rõ ngành hàng và thời hạn hiệu lực.
          </p>
        </div>
      </div>

      {/* Export B2B Sound Plan PNG */}
      <button
        type="button"
        onClick={handleExportSoundPlan}
        className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
      >
        <Download className="h-4 w-4" />
        <span>
          {exportSuccess ? 'Đã tải Bản Kế Hoạch Âm Thanh (PNG)' : 'Xuất Kế Hoạch Âm Thanh (PNG)'}
        </span>
      </button>
    </div>
  );
}
