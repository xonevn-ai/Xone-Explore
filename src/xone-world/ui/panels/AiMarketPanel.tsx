import { ArrowUpRight, CheckCircle2, Film, Mic, Music, Smartphone, Sparkles } from 'lucide-react';
import { useState } from 'react';
import {
  MARKETPLACE_LICENSE_TIERS,
  simulateAiCritic,
  type SimulatedTrackConcept,
} from '../../core/xoneCatalog';
import { ZoneVisualBanner } from './ZoneVisualBanner';

interface AiMarketPanelProps {
  onCriticSimulated: () => void;
  onNavigateRequest: (path: string, title: string, description?: string) => void;
}

export function AiMarketPanel({
  onCriticSimulated,
  onNavigateRequest,
}: AiMarketPanelProps) {
  const [ideaInput, setIdeaInput] = useState('Chiều mưa Đà Lạt bên quán cafe gỗ ấm, giai điệu Acoustic nhẹ nhàng');
  const [concepts, setConcepts] = useState<SimulatedTrackConcept[]>(() =>
    simulateAiCritic('Chiều mưa Đà Lạt bên quán cafe gỗ ấm, giai điệu Acoustic nhẹ nhàng'),
  );
  const [selectedConceptId, setSelectedConceptId] = useState<string>('concept-a');
  const [isScoring, setIsScoring] = useState(false);

  const selectedConcept =
    concepts.find((c) => c.id === selectedConceptId) ?? concepts[0];

  const handleRunCritic = () => {
    setIsScoring(true);
    onCriticSimulated();
    window.setTimeout(() => {
      const next = simulateAiCritic(ideaInput);
      setConcepts(next);
      setSelectedConceptId(next[0].id);
      setIsScoring(false);
    }, 320);
  };

  return (
    <div className="space-y-4">
      <ZoneVisualBanner
        src="./images/zone-ai-market.jpg"
        alt="Sáng tạo AI & Sàn Nhạc XONE Media"
        badge="Sáng tạo & Sàn Nhạc"
        caption="AI Critic 11 tiêu chí, Songwriters 2026 & 4 gói giấy phép KHÔNG độc quyền"
      />

      {/* Interactive AI Critic 11-criteria mini simulator */}
      <div className="rounded-xl border border-emerald-500/25 bg-[#070d16]/90 p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white">
            Mô phỏng sáng tạo & AI Critic 11 tiêu chí
          </span>
          <span className="font-mono-num text-[11px] text-emerald-400">11 tiêu chí</span>
        </div>

        <textarea
          value={ideaInput}
          onChange={(e) => setIdeaInput(e.target.value)}
          rows={2}
          placeholder="Nhập ý tưởng bài hát, bối cảnh hoặc cảm xúc..."
          className="mt-2 w-full resize-none rounded-xl border border-slate-700/80 bg-[#0b1320] px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
        />

        <button
          type="button"
          onClick={handleRunCritic}
          disabled={isScoring}
          className="mt-2 inline-flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{isScoring ? 'Đang phân tích 11 tiêu chí…' : 'Chấm điểm AI Critic 11 tiêu chí'}</span>
        </button>

        {/* 2 selectable track concept cards */}
        <div className="mt-3 grid grid-cols-1 gap-2">
          {concepts.map((concept) => {
            const active = concept.id === selectedConcept?.id;
            return (
              <button
                key={concept.id}
                type="button"
                onClick={() => setSelectedConceptId(concept.id)}
                className={`w-full rounded-xl border p-2.5 text-left transition-colors ${
                  active
                    ? 'border-emerald-400/60 bg-emerald-500/12'
                    : 'border-slate-800 bg-slate-900/65 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-white">{concept.title}</span>
                  <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
                    {concept.overallScore}/100
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-300">
                  {concept.style} · {concept.bpm} BPM · {concept.keySignature}
                </div>
                <p className="mt-1 text-[11px] text-slate-400">{concept.summary}</p>
              </button>
            );
          })}
        </div>

        {/* 11-criteria compact breakdown for selected concept */}
        {selectedConcept && (
          <div className="mt-3 border-t border-slate-800 pt-2.5">
            <div className="text-[11px] font-medium text-slate-300">
              Bảng điểm 11 tiêu chí · {selectedConcept.title}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {selectedConcept.criteriaScores.map((item) => (
                <div key={item.label} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="truncate text-slate-400">{item.label}</span>
                    <span className="font-mono-num text-slate-200">{item.score}</span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-300"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Follow-up workflow routes */}
            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() =>
                  onNavigateRequest(
                    '/tao-nhac',
                    'Tạo nhạc AI miễn phí mỗi ngày',
                    'Viết lời chuẩn nhạc sĩ, chấm 11 tiêu chí AI Critic và xuất thành ca khúc hoàn chỉnh.',
                  )
                }
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-2 py-1.5 text-[11px] font-medium text-emerald-200 hover:border-emerald-400 hover:text-white"
              >
                <Sparkles className="h-3 w-3 text-emerald-400 shrink-0" />
                <span className="truncate">Tạo nhạc AI</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigateRequest(
                    '/karaoke',
                    'Karaoke 9:16 Studio',
                    'Đồng bộ lời Việt từng chữ và xuất video dọc 9:16 sẵn sàng chia sẻ.',
                  )
                }
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-slate-700/90 bg-slate-900 px-2 py-1.5 text-[11px] font-medium text-slate-200 hover:border-emerald-400/50 hover:text-white"
              >
                <Mic className="h-3 w-3 text-emerald-400 shrink-0" />
                <span className="truncate">Karaoke 9:16</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigateRequest(
                    '/video-studio',
                    'XONE Video Studio',
                    'Dựng mạch hình ảnh đồng bộ nhịp phách cho bản thu mới.',
                  )
                }
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-slate-700/90 bg-slate-900 px-2 py-1.5 text-[11px] font-medium text-slate-200 hover:border-emerald-400/50 hover:text-white"
              >
                <Film className="h-3 w-3 text-emerald-400 shrink-0" />
                <span className="truncate">Video Studio</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigateRequest(
                    '/cuoc-thi',
                    'XONE Songwriters 2026',
                    'Sân chơi cộng đồng dành cho tác giả lời và người sáng tạo giai điệu.',
                  )
                }
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-slate-700/90 bg-slate-900 px-2 py-1.5 text-[11px] font-medium text-slate-200 hover:border-amber-400/50 hover:text-amber-200"
              >
                <Music className="h-3 w-3 text-amber-300 shrink-0" />
                <span className="truncate">Cuộc thi</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Exact 4-tier Non-Exclusive Sàn Nhạc pricing table */}
      <div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-white">Sàn Nhạc XONE · 4 gói KHÔNG độc quyền</span>
          <button
            type="button"
            onClick={() =>
              onNavigateRequest(
                '/san-nhac',
                'Sàn Nhạc XONE Media',
                'Cấp phép sử dụng âm nhạc KHÔNG độc quyền rõ ràng theo từng mục đích.',
              )
            }
            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-400 hover:text-emerald-300"
          >
            <span>/san-nhac</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>

        <div className="mt-2 space-y-2">
          {MARKETPLACE_LICENSE_TIERS.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() =>
                onNavigateRequest(
                  '/san-nhac',
                  `Gói ${tier.name} — ${tier.priceLabel}`,
                  `${tier.summary} ${tier.legalNote}`,
                )
              }
              className={`w-full rounded-xl border p-3 text-left transition-colors ${
                tier.isTopTier
                  ? 'border-amber-400/40 bg-amber-400/8 hover:border-amber-300/70'
                  : 'border-slate-800 bg-[#070d16]/80 hover:border-emerald-500/40'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-white">{tier.name}</span>
                <span
                  className={`font-mono-num text-sm font-bold ${
                    tier.isTopTier ? 'text-amber-300' : 'text-emerald-400'
                  }`}
                >
                  {tier.priceLabel}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-300">{tier.summary}</p>
              <p className="mt-1 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
                <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
                <span>{tier.legalNote}</span>
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* TTS & App XONE MUSIC */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() =>
            onNavigateRequest(
              '/doc-van-ban',
              'XONE Giọng Đọc AI (TTS)',
              'Tạo lời dẫn tiếng Việt tự nhiên cho thông báo cửa hàng và video thuyết minh.',
            )
          }
          className="rounded-xl border border-slate-800 bg-[#070d16]/80 p-3 text-left transition-colors hover:border-emerald-500/40"
        >
          <div className="text-xs font-semibold text-white">Giọng đọc TTS Việt</div>
          <div className="mt-0.5 text-[11px] text-slate-400">Lời dẫn tự nhiên cho quán & video</div>
        </button>

        <button
          type="button"
          onClick={() =>
            onNavigateRequest(
              '/tai-app',
              'Ứng dụng XONE MUSIC (Flutter)',
              'Phát nhạc nền thương mại ổn định trên điện thoại & máy tính bảng.',
            )
          }
          className="rounded-xl border border-slate-800 bg-[#070d16]/80 p-3 text-left transition-colors hover:border-emerald-500/40"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
            <span>App XONE MUSIC</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">193 tệp Flutter đa thiết bị</div>
        </button>
      </div>
    </div>
  );
}
