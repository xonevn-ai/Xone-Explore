interface ZoneVisualBannerProps {
  src: string;
  alt: string;
  badge: string;
  caption: string;
  accent?: 'emerald' | 'amber';
}

export function ZoneVisualBanner({
  src,
  alt,
  badge,
  caption,
  accent = 'emerald',
}: ZoneVisualBannerProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border bg-[#070d16] ${
        accent === 'amber' ? 'border-amber-400/35' : 'border-emerald-500/25'
      }`}
    >
      <div className="aspect-[16/9] w-full overflow-hidden">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
      </div>
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070d16] via-[#070d16]/35 to-transparent"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5">
        <div>
          <span
            className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
              accent === 'amber'
                ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35'
            }`}
          >
            {badge}
          </span>
          <p className="mt-1 text-[11px] font-medium leading-snug text-slate-100">{caption}</p>
        </div>
      </div>
    </div>
  );
}
