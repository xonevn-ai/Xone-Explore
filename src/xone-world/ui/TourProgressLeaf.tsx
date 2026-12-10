import { useEffect, useRef, useState } from 'react';
import { Square } from 'lucide-react';
import {
  TOUR_TOTAL_DURATION_SEC,
  getTourChapterAt,
} from '../core/tourScript';
import type { TourChapter } from '../core/types';

interface TourProgressLeafProps {
  isRunning: boolean;
  isRecordingMode: boolean;
  onChapterChange: (chapter: TourChapter) => void;
  onComplete: () => void;
  onStop: () => void;
}

function formatSeconds(sec: number): string {
  const clamped = Math.max(0, Math.min(TOUR_TOTAL_DURATION_SEC, Math.floor(sec)));
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

/**
 * Isolated leaf component for the 60-second Auto-Tour timer and cinematic subtitles.
 * Keeps high-frequency timer updates strictly inside this leaf so the rest of the HUD never re-renders.
 */
export function TourProgressLeaf({
  isRunning,
  isRecordingMode,
  onChapterChange,
  onComplete,
  onStop,
}: TourProgressLeafProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const startTimeRef = useRef<number>(0);
  const lastChapterIdRef = useRef<string | null>(null);

  const onChapterChangeRef = useRef(onChapterChange);
  const onCompleteRef = useRef(onComplete);
  onChapterChangeRef.current = onChapterChange;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!isRunning) {
      setElapsedSec(0);
      lastChapterIdRef.current = null;
      return;
    }

    startTimeRef.current = performance.now();
    const firstChapter = getTourChapterAt(0);
    lastChapterIdRef.current = firstChapter.id;
    onChapterChangeRef.current(firstChapter);

    const timer = window.setInterval(() => {
      const nextElapsed = (performance.now() - startTimeRef.current) / 1000;
      if (nextElapsed >= TOUR_TOTAL_DURATION_SEC) {
        setElapsedSec(TOUR_TOTAL_DURATION_SEC);
        window.clearInterval(timer);
        onCompleteRef.current();
        return;
      }

      setElapsedSec(nextElapsed);
      const chapter = getTourChapterAt(nextElapsed);
      if (chapter.id !== lastChapterIdRef.current) {
        lastChapterIdRef.current = chapter.id;
        onChapterChangeRef.current(chapter);
      }
    }, 150);

    return () => {
      window.clearInterval(timer);
    };
  }, [isRunning]);

  if (!isRunning) return null;

  const chapter = getTourChapterAt(elapsedSec);
  const progressPct = Math.min(100, (elapsedSec / TOUR_TOTAL_DURATION_SEC) * 100);

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-4 transition-all duration-300 ${
        isRecordingMode ? 'bottom-10' : 'bottom-24 sm:bottom-24'
      }`}
    >
      <div
        className={`pointer-events-auto w-full rounded-xl border border-emerald-500/30 bg-[#0b1320]/90 px-4 py-3 shadow-2xl ${
          isRecordingMode ? 'max-w-2xl text-center' : 'max-w-xl'
        }`}
      >
        <div
          className={`flex items-center gap-3 text-xs text-slate-300 ${
            isRecordingMode ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="font-semibold text-emerald-400">{chapter.chapterLabel}</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono-num text-slate-300">
              {formatSeconds(elapsedSec)} / 01:00
            </span>
          </div>

          {!isRecordingMode && (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-white whitespace-nowrap shrink-0"
            >
              <Square className="h-3 w-3 text-red-400" />
              Dừng tham quan
            </button>
          )}
        </div>

        <p className="mt-1.5 text-sm font-semibold text-white">{chapter.headline}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{chapter.subtitle}</p>

        <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-emerald-500 transition-[width] duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
