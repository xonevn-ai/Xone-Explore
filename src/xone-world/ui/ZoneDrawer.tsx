import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ZoneId } from '../core/types';
import { ZONE_MAP } from '../core/xoneCatalog';

interface ZoneDrawerProps {
  activeZone: ZoneId;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function ZoneDrawer({
  activeZone,
  isOpen,
  onClose,
  children,
}: ZoneDrawerProps) {
  if (!isOpen) return null;

  const zone = ZONE_MAP[activeZone];
  const isHeritage = activeZone === 'ben_trong_dong';

  return (
    <aside
      aria-label={zone.title}
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-20 flex max-h-[68vh] flex-col rounded-t-2xl border-t border-emerald-500/25 bg-[#0b1320]/90 shadow-2xl sm:inset-x-auto sm:bottom-24 sm:right-4 sm:top-[76px] sm:max-h-none sm:w-[368px] sm:rounded-2xl sm:border lg:w-[392px]"
    >
      {/* Mobile sheet handle */}
      <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
        <span className="h-1 w-10 rounded-full bg-slate-600/80" />
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-800/90 px-4 py-3.5">
        <div className="min-w-0">
          <div
            className={`text-[11px] font-semibold ${
              isHeritage ? 'text-amber-300' : 'text-emerald-400'
            }`}
          >
            {zone.shortLabel}
          </div>
          <h2 className="mt-0.5 text-sm font-bold leading-snug text-white">
            {zone.title}
          </h2>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
            {zone.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-[#070d16]/75 text-slate-300 transition-colors hover:border-emerald-500/45 hover:text-white focus-visible:outline-2 focus-visible:outline-emerald-400"
          aria-label="Thu gọn bảng thông tin"
          title="Thu gọn để ngắm toàn cảnh 3D"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable panel body with pb-24 mobile safe area above BottomZoneDock */}
      <div className="xone-scroll flex-1 overflow-y-auto px-4 pt-3.5 pb-24 sm:pb-4">
        {children}
      </div>
    </aside>
  );
}
