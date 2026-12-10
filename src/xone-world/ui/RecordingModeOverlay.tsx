import { Eye, Frame, Play, Square } from 'lucide-react';
import { useState } from 'react';

interface RecordingModeOverlayProps {
  isTourRunning: boolean;
  onExitRecordingMode: () => void;
  onToggleTour: () => void;
}

type FrameGuide = 'none' | '16:9' | '9:16';

export function RecordingModeOverlay({
  isTourRunning,
  onExitRecordingMode,
  onToggleTour,
}: RecordingModeOverlayProps) {
  const [frameGuide, setFrameGuide] = useState<FrameGuide>('none');

  return (
    <>
      {/* Optional 16:9 or 9:16 screen-recording framing guide */}
      {frameGuide !== 'none' && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center p-6">
          <div
            className={`relative border border-emerald-400/55 shadow-[0_0_0_9999px_rgba(3,7,14,0.45)] ${
              frameGuide === '16:9'
                ? 'aspect-video w-full max-w-[1120px]'
                : 'aspect-[9/16] h-[84vh] max-h-[820px]'
            }`}
          >
            <span className="absolute left-3 top-2 font-mono-num text-[11px] font-medium text-emerald-300/80">
              Khung ghi hình {frameGuide}
            </span>
          </div>
        </div>
      )}

      {/* Subtle corner brand watermark */}
      <div className="pointer-events-none fixed left-5 top-5 z-20 flex items-center gap-2.5 opacity-85">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/40 bg-[#070d16]/75 font-mono-num text-xs font-bold text-emerald-400">
          X
        </span>
        <div className="leading-tight">
          <div className="text-xs font-bold tracking-wide text-white">XONE WORLD 3D</div>
          <div className="text-[10px] text-slate-300">xone.vn · XONE Media</div>
        </div>
      </div>

      {/* Discreet hover/tap control bar to switch framing guide, toggle tour, or exit */}
      <div
        data-recording-controls="true"
        className="fixed right-4 top-4 z-30 flex items-center gap-1.5 opacity-45 transition-opacity duration-200 hover:opacity-100 focus-within:opacity-100"
      >
        <div className="hidden sm:flex items-center gap-1 rounded-xl border border-slate-700/70 bg-[#0b1320]/80 p-1">
          <Frame className="ml-1.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {(['none', '16:9', '9:16'] as FrameGuide[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFrameGuide(mode)}
              className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                frameGuide === mode
                  ? 'bg-emerald-500/25 text-emerald-300'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {mode === 'none' ? 'Tắt khung' : mode}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleTour}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-[#0b1320]/85 px-3 py-1.5 text-xs font-medium text-emerald-200 transition-colors hover:border-emerald-400"
        >
          {isTourRunning ? (
            <>
              <Square className="h-3.5 w-3.5 text-red-400" />
              <span>Dừng Tour</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current text-emerald-400" />
              <span>Chạy Tour 60s</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onExitRecordingMode}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-600/80 bg-[#0b1320]/88 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-emerald-400/70"
        >
          <Eye className="h-3.5 w-3.5 text-emerald-400" />
          <span>Hiện lại HUD</span>
        </button>
      </div>
    </>
  );
}
