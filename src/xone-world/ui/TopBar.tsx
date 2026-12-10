import {
  Camera,
  ExternalLink,
  Gauge,
  Play,
  Share2,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { XONE_ORIGIN } from '../core/safeUrl';
import type { PerfMode } from '../core/types';

interface TopBarProps {
  isPlaying: boolean;
  isTourRunning: boolean;
  perfMode: PerfMode;
  currentBpm: number;
  onToggleAudio: () => void;
  onToggleTour: () => void;
  onToggleRecordingMode: () => void;
  onOpenQuiz: () => void;
  onOpenShareCard: () => void;
  onPerfModeChange: (mode: PerfMode) => void;
  onResetCamera: () => void;
}

const PERF_OPTIONS: Array<{ value: PerfMode; label: string }> = [
  { value: 'auto', label: 'Tự động' },
  { value: 'high', label: 'Cao' },
  { value: 'battery_saver', label: '30fps' },
];

export function TopBar({
  isPlaying,
  isTourRunning,
  perfMode,
  currentBpm,
  onToggleAudio,
  onToggleTour,
  onToggleRecordingMode,
  onOpenQuiz,
  onOpenShareCard,
  onPerfModeChange,
  onResetCamera,
}: TopBarProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 p-3 sm:p-4">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 lg:flex-nowrap">
        {/* Brand mark */}
        <button
          type="button"
          onClick={onResetCamera}
          className="pointer-events-auto flex min-h-[44px] items-center gap-2.5 rounded-xl border border-emerald-500/25 bg-[#0b1320]/88 px-3.5 py-2 text-left transition-colors hover:border-emerald-400/50 focus-visible:outline-2 focus-visible:outline-emerald-400"
          title="Đưa góc nhìn về toàn cảnh đảo XONE"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 font-mono-num text-sm font-bold text-emerald-400 border border-emerald-500/35">
            X
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-bold tracking-tight text-white whitespace-nowrap">
              XONE World 3D
            </span>
            <span className="hidden text-[11px] text-slate-400 2xl:block whitespace-nowrap">
              Tổ Hợp Trải Nghiệm Tương Tác XONE Media
            </span>
          </span>
        </button>

        {/* Action controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2 lg:flex-nowrap">
          {/* Audio toggle with mini static/reactive bars */}
          <button
            type="button"
            onClick={onToggleAudio}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400 ${
              isPlaying
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                : 'border-emerald-500/25 bg-[#0b1320]/88 text-slate-200 hover:border-emerald-400/45 hover:text-white'
            }`}
          >
            {isPlaying ? (
              <Volume2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
            <span>{isPlaying ? 'Đang phát thử' : 'Bật âm thanh thử'}</span>
            {isPlaying && (
              <span className="hidden items-end gap-0.5 sm:inline-flex" aria-hidden="true">
                <span className="h-2.5 w-0.5 rounded-full bg-emerald-400" />
                <span className="h-3.5 w-0.5 rounded-full bg-emerald-300" />
                <span className="h-2 w-0.5 rounded-full bg-amber-300" />
                <span className="ml-1 font-mono-num text-[11px] text-emerald-300">
                  {currentBpm} BPM
                </span>
              </span>
            )}
          </button>

          {/* Auto-Tour 60s */}
          <button
            type="button"
            onClick={onToggleTour}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400 ${
              isTourRunning
                ? 'border-red-500/50 bg-red-500/15 text-red-200'
                : 'border-emerald-500/35 bg-emerald-500 text-slate-950 hover:bg-emerald-400'
            }`}
          >
            {isTourRunning ? (
              <>
                <Square className="h-3.5 w-3.5" />
                <span>Dừng Tour</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Auto-Tour 60s</span>
              </>
            )}
          </button>

          {/* 30s Identity Quiz */}
          <button
            type="button"
            onClick={onOpenQuiz}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0b1320]/88 px-3 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-400/50 hover:text-amber-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">Trắc nghiệm 30s</span>
            <span className="sm:hidden">Quiz 30s</span>
          </button>

          {/* Share Card PNG quick button */}
          <button
            type="button"
            onClick={onOpenShareCard}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0b1320]/88 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-400/50 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400"
            title="Xuất thẻ chia sẻ PNG (1:1 & 9:16)"
            aria-label="Xuất thẻ chia sẻ PNG"
          >
            <Share2 className="h-4 w-4 text-emerald-400" />
            <span className="hidden 2xl:inline">Thẻ chia sẻ</span>
          </button>

          {/* Clean Video Recording Mode */}
          <button
            type="button"
            onClick={onToggleRecordingMode}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0b1320]/88 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-400/50 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400"
            title="Ẩn toàn bộ bảng điều khiển để quay màn hình"
          >
            <Camera className="h-4 w-4 text-emerald-400" />
            <span className="hidden xl:inline">Quay Video</span>
          </button>

          {/* Direct XONE portal shortcut */}
          <a
            href={XONE_ORIGIN}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-emerald-500/35 bg-[#0b1320]/88 px-3 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:border-emerald-400 hover:bg-emerald-500/15 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400"
            title="Mở trang chủ chính thức XONE Media"
          >
            <span>xone.vn</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {/* Performance Mode selector */}
          <div
            className="hidden xl:flex min-h-[44px] items-center gap-1 rounded-xl border border-emerald-500/25 bg-[#0b1320]/88 px-1.5 py-1"
            role="group"
            aria-label="Chế độ hiệu năng đồ họa 3D"
          >
            <Gauge className="mx-1 h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            {PERF_OPTIONS.map((opt) => {
              const active = perfMode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onPerfModeChange(opt.value)}
                  className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
