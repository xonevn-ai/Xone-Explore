import {
  Camera,
  ExternalLink,
  Play,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { XONE_ORIGIN } from '../core/safeUrl';

interface TopBarProps {
  isPlaying: boolean;
  isTourRunning: boolean;
  isCustomizerOpen: boolean;
  currentBpm: number;
  onToggleAudio: () => void;
  onToggleTour: () => void;
  onToggleCustomizer: () => void;
  onToggleRecordingMode: () => void;
  onOpenQuiz: () => void;
  onOpenShareCard: () => void;
  onResetCamera: () => void;
}

export function TopBar({
  isPlaying,
  isTourRunning,
  isCustomizerOpen,
  currentBpm,
  onToggleAudio,
  onToggleTour,
  onToggleCustomizer,
  onToggleRecordingMode,
  onOpenQuiz,
  onOpenShareCard,
  onResetCamera,
}: TopBarProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 px-3 py-2.5 sm:px-4 sm:py-3">
      <div className="mx-auto flex max-w-[1440px] flex-nowrap items-center justify-between gap-2">
        {/* Brand mark */}
        <button
          type="button"
          onClick={onResetCamera}
          className="pointer-events-auto flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl border border-emerald-500/25 bg-[#0b1320]/90 px-3 py-2 text-left transition-colors hover:border-emerald-400/50 focus-visible:outline-2 focus-visible:outline-emerald-400"
          title="Đưa góc nhìn về toàn cảnh đảo XONE"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/15 font-mono-num text-sm font-bold text-emerald-400">
            X
          </span>
          <span className="flex flex-col leading-tight">
            <span className="whitespace-nowrap text-sm font-bold tracking-tight text-white">
              XONE World 3D
            </span>
            <span className="hidden whitespace-nowrap text-[11px] text-slate-400 xl:block">
              Tổ Hợp Trải Nghiệm Tương Tác XONE Media
            </span>
          </span>
        </button>

        {/* Action controls — strictly 1 clean row on desktop */}
        <div className="pointer-events-auto flex flex-nowrap items-center gap-1.5 overflow-x-auto sm:gap-2">
          {/* Audio toggle */}
          <button
            type="button"
            onClick={onToggleAudio}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 sm:px-3 ${
              isPlaying
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                : 'border-emerald-500/25 bg-[#0b1320]/90 text-slate-200 hover:border-emerald-400/45 hover:text-white'
            }`}
          >
            {isPlaying ? (
              <Volume2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
            <span className="hidden sm:inline">
              {isPlaying ? 'Đang phát thử' : 'Bật âm thanh thử'}
            </span>
            {isPlaying && (
              <span className="hidden items-end gap-0.5 md:inline-flex" aria-hidden="true">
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
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 sm:px-3 ${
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

          {/* World Studio Customizer Toggle */}
          <button
            type="button"
            onClick={onToggleCustomizer}
            aria-expanded={isCustomizerOpen}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 sm:px-3 ${
              isCustomizerOpen
                ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                : 'border-emerald-500/25 bg-[#0b1320]/90 text-slate-100 hover:border-emerald-400/50 hover:text-white'
            }`}
            title="Tùy chỉnh bầu trời, thời tiết, không gian, vật thể và máy quay 3D"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-400" />
            <span>Tùy chỉnh 3D</span>
          </button>

          {/* 30s Identity Quiz */}
          <button
            type="button"
            onClick={onOpenQuiz}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-500/25 bg-[#0b1320]/90 px-2.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-400/50 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-emerald-400 sm:px-3"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden md:inline">Trắc nghiệm 30s</span>
            <span className="md:hidden">Quiz</span>
          </button>

          {/* Share Card PNG quick button */}
          <button
            type="button"
            onClick={onOpenShareCard}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-500/25 bg-[#0b1320]/90 px-2.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-emerald-400 sm:px-3"
            title="Xuất thẻ chia sẻ PNG (1:1 & 9:16)"
            aria-label="Xuất thẻ chia sẻ PNG"
          >
            <Share2 className="h-4 w-4 text-emerald-400" />
            <span className="hidden xl:inline">Thẻ chia sẻ</span>
          </button>

          {/* Clean Video Recording Mode */}
          <button
            type="button"
            onClick={onToggleRecordingMode}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-500/25 bg-[#0b1320]/90 px-2.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-emerald-400 sm:px-3"
            title="Ẩn toàn bộ bảng điều khiển để quay màn hình"
            aria-label="Chế độ Quay Video"
          >
            <Camera className="h-4 w-4 text-emerald-400" />
            <span className="hidden lg:inline">Quay Video</span>
          </button>

          {/* Direct XONE portal shortcut */}
          <a
            href={XONE_ORIGIN}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-emerald-500/35 bg-[#0b1320]/90 px-2.5 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:border-emerald-400 hover:bg-emerald-500/15 hover:text-white focus-visible:outline-2 focus-visible:outline-emerald-400 sm:px-3"
            title="Mở trang chủ chính thức XONE Media"
          >
            <span>xone.vn</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}
