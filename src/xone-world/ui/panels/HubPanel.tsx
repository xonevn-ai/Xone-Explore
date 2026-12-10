import { ArrowRight, Play, Sparkles } from 'lucide-react';
import type { ZoneId } from '../../core/types';
import { PLATFORM_STATS, XONE_BRAND, ZONES } from '../../core/xoneCatalog';
import { ZoneVisualBanner } from './ZoneVisualBanner';

interface HubPanelProps {
  onSelectZone: (zone: ZoneId) => void;
  onStartTour: () => void;
  onOpenQuiz: () => void;
}

export function HubPanel({
  onSelectZone,
  onStartTour,
  onOpenQuiz,
}: HubPanelProps) {
  const exploreZones = ZONES.filter((z) => z.id !== 'hub');

  return (
    <div className="space-y-4">
      <ZoneVisualBanner
        src="./images/zone-hub.jpg"
        alt="Tổng quan hệ sinh thái XONE Media"
        badge="XONE Ecosystem"
        caption="Âm nhạc bản quyền Việt, công cụ AI trên thiết bị & không gian giải trí"
      />

      {/* Verified platform milestones */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-slate-200">Nền tảng kỹ thuật xác thực</span>
          <span className="font-mono-num text-emerald-400">{XONE_BRAND.originDate}</span>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {PLATFORM_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-800/90 bg-[#070d16]/85 px-3 py-2.5"
            >
              <div className="font-mono-num text-base font-bold text-white">{stat.value}</div>
              <div className="mt-0.5 text-[11px] font-medium text-emerald-400">{stat.detail}</div>
              <div className="text-[11px] text-slate-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Mandatory AI Transparency Declaration */}
      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-3.5">
        <div className="text-xs font-semibold text-emerald-300">
          Tuyên bố minh bạch sáng tạo âm nhạc
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
          {XONE_BRAND.aiTransparencyStatement}
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
          {XONE_BRAND.nonExclusiveNotice}
        </p>
      </div>

      {/* Primary guided experiences */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onStartTour}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Auto-Tour 60s</span>
        </button>
        <button
          type="button"
          onClick={onOpenQuiz}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-400/20"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span>Trắc nghiệm 30s</span>
        </button>
      </div>

      {/* Quick jump cards */}
      <div>
        <div className="text-xs font-semibold text-slate-200">Khám phá nhanh 4 phân khu</div>
        <div className="mt-2 space-y-1.5">
          {exploreZones.map((zone) => (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              className="group flex w-full min-h-[48px] items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#070d16]/75 px-3 py-2.5 text-left transition-colors hover:border-emerald-500/40 hover:bg-slate-900/90"
            >
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white group-hover:text-emerald-300">
                  {zone.title}
                </div>
                <div className="truncate text-[11px] text-slate-400">{zone.subtitle}</div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
