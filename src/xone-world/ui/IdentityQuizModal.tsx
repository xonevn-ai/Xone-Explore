import { ArrowRight, ArrowUpRight, CheckCircle2, RotateCcw, Share2, X } from 'lucide-react';
import { useState } from 'react';
import {
  IDENTITY_QUIZ_QUESTIONS,
  evaluateIdentityQuiz,
} from '../core/identityQuiz';
import type { MusicPersonaResult } from '../core/types';

interface IdentityQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (result: MusicPersonaResult) => void;
  onOpenShareCard: (result: MusicPersonaResult) => void;
  onNavigateRequest: (path: string, title: string, description?: string) => void;
}

export function IdentityQuizModal({
  isOpen,
  onClose,
  onComplete,
  onOpenShareCard,
  onNavigateRequest,
}: IdentityQuizModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<MusicPersonaResult | null>(null);

  if (!isOpen) return null;

  const currentQuestion = IDENTITY_QUIZ_QUESTIONS[stepIndex];

  const handlePickOption = (optionId: string) => {
    const nextAnswers = { ...answers, [currentQuestion.id]: optionId };
    setAnswers(nextAnswers);

    if (stepIndex < IDENTITY_QUIZ_QUESTIONS.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      const evaluated = evaluateIdentityQuiz(nextAnswers);
      setResult(evaluated);
      onComplete(evaluated);
    }
  };

  const handleRestart = () => {
    setStepIndex(0);
    setAnswers({});
    setResult(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-emerald-500/30 bg-[#0b1320] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-amber-300">
              {result
                ? 'Kết quả hồ sơ bản sắc âm nhạc'
                : `Trắc nghiệm 30 giây · Bước ${currentQuestion.stepNumber} / ${IDENTITY_QUIZ_QUESTIONS.length}`}
            </p>
            <h3 id="quiz-modal-title" className="mt-1 text-base font-bold text-white">
              {result ? result.title : currentQuestion.prompt}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
            aria-label="Đóng trắc nghiệm"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!result ? (
          <div className="mt-4 space-y-2">
            {/* Step progress bar */}
            <div className="mb-3 flex gap-1.5">
              {IDENTITY_QUIZ_QUESTIONS.map((q, idx) => (
                <div
                  key={q.id}
                  className={`h-1 flex-1 rounded-full ${
                    idx <= stepIndex ? 'bg-emerald-400' : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>

            {currentQuestion.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePickOption(opt.id)}
                className="group flex w-full min-h-[56px] items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070d16]/85 px-4 py-3 text-left transition-colors hover:border-emerald-400/60 hover:bg-emerald-500/10"
              >
                <div>
                  <div className="text-xs font-semibold text-white group-hover:text-emerald-200">
                    {opt.label}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{opt.caption}</div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400" />
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-emerald-500/25 bg-[#070d16]/90 p-4">
              <div className="text-xs font-semibold text-emerald-300">{result.tagline}</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-200">{result.description}</p>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-800 pt-2.5 text-[11px]">
                <span className="font-mono-num font-semibold text-amber-300">
                  {result.bpmSignature}
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-slate-300">{result.sonicTraits.join(' · ')}</span>
              </div>
            </div>

            {/* 2 Recommended XONE routes */}
            <div>
              <div className="text-xs font-semibold text-slate-200">
                2 điểm đến gợi ý dành riêng cho bạn
              </div>
              <div className="mt-2 space-y-2">
                {result.recommendedRoutes.map((routeItem) => (
                  <button
                    key={routeItem.path}
                    type="button"
                    onClick={() =>
                      onNavigateRequest(routeItem.path, routeItem.label, routeItem.reason)
                    }
                    className="group flex w-full min-h-[52px] items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#070d16]/80 px-3.5 py-2.5 text-left transition-colors hover:border-emerald-400/55"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{routeItem.label}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">{routeItem.reason}</div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-emerald-400" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Làm lại</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenShareCard(result)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Tạo thẻ chia sẻ PNG (1:1 & 9:16)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
