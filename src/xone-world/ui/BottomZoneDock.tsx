import {
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  Landmark,
  Sliders,
  Sparkles,
} from 'lucide-react';
import type { ZoneId } from '../core/types';
import { ZONES } from '../core/xoneCatalog';

interface BottomZoneDockProps {
  activeZone: ZoneId;
  drawerOpen: boolean;
  onSelectZone: (zone: ZoneId) => void;
  onToggleDrawer: () => void;
}

const ZONE_ICONS: Record<ZoneId, typeof Compass> = {
  hub: Compass,
  b2b_spaces: Building2,
  audio_studio: Sliders,
  ai_market: Sparkles,
  ben_trong_dong: Landmark,
};

export function BottomZoneDock({
  activeZone,
  drawerOpen,
  onSelectZone,
  onToggleDrawer,
}: BottomZoneDockProps) {
  return (
    <nav
      aria-label="Điều hướng 5 phân khu XONE World 3D"
      className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3 sm:bottom-5"
    >
      <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-emerald-500/25 bg-[#0b1320]/90 p-1.5 shadow-2xl">
        {ZONES.map((zone) => {
          const Icon = ZONE_ICONS[zone.id];
          const isActive = activeZone === zone.id;
          const isHeritage = zone.id === 'ben_trong_dong';
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                isActive
                  ? isHeritage
                    ? 'bg-amber-400/20 text-amber-200 border border-amber-400/45'
                    : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45'
                  : 'border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive
                    ? isHeritage
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                    : 'text-slate-400'
                }`}
              />
              <span>{zone.shortLabel}</span>
            </button>
          );
        })}

        <div className="mx-0.5 h-6 w-px bg-slate-700/70 shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleDrawer}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800/70 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400"
          title={drawerOpen ? 'Thu gọn bảng chi tiết phân khu' : 'Mở bảng chi tiết phân khu'}
        >
          {drawerOpen ? (
            <>
              <ChevronDown className="h-4 w-4 text-emerald-400" />
              <span className="hidden sm:inline">Ẩn bảng</span>
            </>
          ) : (
            <>
              <ChevronUp className="h-4 w-4 text-emerald-400" />
              <span className="hidden sm:inline">Chi tiết</span>
            </>
          )}
        </button>
      </div>
    </nav>
  );
}
