import { ArrowUpRight, ShieldCheck, Sliders, Volume2 } from 'lucide-react';
import type { StemId, StemStateMap } from '../../core/types';
import { ON_DEVICE_AI_TOOLS } from '../../core/xoneCatalog';
import { ZoneVisualBanner } from './ZoneVisualBanner';

interface AudioStudioPanelProps {
  isPlaying: boolean;
  isMastered: boolean;
  estimatedLufs: number;
  stems: StemStateMap;
  onEnsureAudioPlaying: () => void;
  onStemMuteToggle: (stem: StemId, nextMuted: boolean) => void;
  onStemSoloToggle: (stem: StemId, nextSolo: boolean) => void;
  onMasterToggle: (enabled: boolean) => void;
  onNavigateRequest: (path: string, title: string, description?: string) => void;
}

const STEM_META: Array<{ id: StemId; label: string; desc: string; colorClass: string }> = [
  { id: 'vocals', label: 'Giọng hát', desc: 'Giai điệu chủ đạo & âm sắc dẫn', colorClass: 'bg-amber-400' },
  { id: 'drums', label: 'Trống', desc: 'Kick, hi-hat & bộ gõ giữ phách', colorClass: 'bg-teal-400' },
  { id: 'bass', label: 'Bass', desc: 'Dải trầm giữ nền hòa âm', colorClass: 'bg-emerald-400' },
  { id: 'other', label: 'Nhạc cụ khác', desc: 'Rhodes, hợp âm & lớp đệm', colorClass: 'bg-emerald-300' },
];

export function AudioStudioPanel({
  isPlaying,
  isMastered,
  estimatedLufs,
  stems,
  onEnsureAudioPlaying,
  onStemMuteToggle,
  onStemSoloToggle,
  onMasterToggle,
  onNavigateRequest,
}: AudioStudioPanelProps) {
  const anySolo = Object.values(stems).some((s) => s.solo);
  const meterPercent = Math.max(8, Math.min(100, ((estimatedLufs + 32) / 22) * 100));

  return (
    <div className="space-y-4">
      <ZoneVisualBanner
        src="./images/zone-studio.jpg"
        alt="XONE Audio Studio DAW Web"
        badge="WebGPU · WASM"
        caption="Phòng thu đa rãnh & tách 4 stems chạy trực tiếp trên trình duyệt"
      />

      {/* Privacy guarantee */}
      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        <p className="text-[11px] leading-relaxed text-slate-200">
          8 công cụ AI chạy cục bộ ngay trên trình duyệt bằng WebGPU/WASM — tệp gốc của bạn không
          tải lên máy chủ ngoài.
        </p>
      </div>

      {/* 4-Stem real Web Audio mixer */}
      <div className="rounded-xl border border-slate-800 bg-[#070d16]/85 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <Sliders className="h-3.5 w-3.5 text-emerald-400" />
            <span>Bộ trộn 4 Stems thời gian thực</span>
          </div>
          {!isPlaying && (
            <button
              type="button"
              onClick={onEnsureAudioPlaying}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Bật loa nghe thử</span>
            </button>
          )}
        </div>

        <div className="mt-2.5 space-y-2">
          {STEM_META.map((item) => {
            const st = stems[item.id];
            const audible = anySolo ? st.solo : !st.muted;
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition-colors ${
                  audible
                    ? 'border-slate-800 bg-slate-900/75'
                    : 'border-slate-800/60 bg-slate-950/60 opacity-60'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`h-6 w-1 rounded-full shrink-0 ${
                      audible ? item.colorClass : 'bg-slate-700'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-white">{item.label}</div>
                    <div className="truncate text-[10px] text-slate-400">{item.desc}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onStemMuteToggle(item.id, !st.muted)}
                    className={`min-h-[34px] min-w-[38px] rounded-md border px-2 text-[11px] font-semibold transition-colors ${
                      st.muted
                        ? 'border-red-500/60 bg-red-500/20 text-red-200'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                    aria-pressed={st.muted}
                    title={`Tắt tiếng ${item.label}`}
                  >
                    Mute
                  </button>
                  <button
                    type="button"
                    onClick={() => onStemSoloToggle(item.id, !st.solo)}
                    className={`min-h-[34px] min-w-[38px] rounded-md border px-2 text-[11px] font-semibold transition-colors ${
                      st.solo
                        ? 'border-amber-400/70 bg-amber-400/20 text-amber-200'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                    aria-pressed={st.solo}
                    title={`Nghe riêng ${item.label}`}
                  >
                    Solo
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Master BS.1770-5 A/B Switch + Simulated LUFS meter */}
      <div className="rounded-xl border border-emerald-500/30 bg-[#070d16]/90 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-white">Master chuẩn BS.1770-5 (A/B)</div>
            <div className="text-[11px] text-slate-400">
              So sánh trực tiếp bản thô và bản đã nén cân bằng EQ
            </div>
          </div>

          <button
            type="button"
            onClick={() => onMasterToggle(!isMastered)}
            role="switch"
            aria-checked={isMastered}
            className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isMastered
                ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-emerald-500/40'
            }`}
          >
            {isMastered ? 'BẬT · Master' : 'TẮT · Bản gốc'}
          </button>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Độ lớn tích hợp mô phỏng</span>
            <span
              className={`font-mono-num font-semibold ${
                isMastered ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {estimatedLufs.toFixed(1)} LUFS
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-300 ${
                isMastered ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              style={{ width: `${meterPercent}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between font-mono-num text-[10px] text-slate-500">
            <span>-24 LUFS</span>
            <span>Mục tiêu phát trực tuyến -14.0 LUFS</span>
          </div>
        </div>
      </div>

      {/* Compact grid of all 8 On-Device AI Tools */}
      <div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">8 công cụ AI chạy trên thiết bị</span>
          <button
            type="button"
            onClick={() =>
              onNavigateRequest(
                '/ai/cong-cu',
                'Trung tâm 8 Công Cụ AI Cục Bộ',
                'Toàn bộ xử lý âm thanh, ảnh và video diễn ra ngay trong trình duyệt.',
              )
            }
            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-400 hover:text-emerald-300"
          >
            <span>/ai/cong-cu</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>

        <div className="mt-2 grid grid-cols-1 gap-1.5">
          {ON_DEVICE_AI_TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => onNavigateRequest(tool.route, tool.name, tool.subtitle)}
              className="group flex w-full min-h-[48px] items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#070d16]/75 px-3 py-2 text-left transition-colors hover:border-emerald-500/40 hover:bg-slate-900"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-xs font-semibold text-white group-hover:text-emerald-300">
                    {tool.name}
                  </span>
                </div>
                <div className="truncate text-[11px] text-slate-400">
                  {tool.badgeText} · {tool.subtitle}
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-emerald-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
