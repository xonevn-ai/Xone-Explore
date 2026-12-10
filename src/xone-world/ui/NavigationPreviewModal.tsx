import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { useState } from 'react';
import { XONE_BRAND } from '../core/xoneCatalog';

interface NavigationPreviewModalProps {
  target: {
    path: string;
    title: string;
    description?: string;
  } | null;
  onClose: () => void;
}

export function NavigationPreviewModal({
  target,
  onClose,
}: NavigationPreviewModalProps) {
  const [copied, setCopied] = useState(false);

  if (!target) return null;

  const fullUrl = `${XONE_BRAND.domain}${target.path.startsWith('/') ? target.path : `/${target.path}`}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nav-preview-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-[#0b1320] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-emerald-400">Xem trước liên kết đích XONE</p>
            <h3 id="nav-preview-title" className="mt-1 text-base font-bold text-white">
              {target.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
            aria-label="Đóng cửa sổ xem trước"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {target.description && (
          <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{target.description}</p>
        )}

        <div className="mt-4 rounded-xl border border-slate-800 bg-[#070d16] px-3.5 py-2.5">
          <div className="text-[11px] text-slate-400">Đường dẫn đích trên hệ thống XONE</div>
          <div className="mt-1 break-all font-mono-num text-xs font-medium text-emerald-300">
            {fullUrl}
          </div>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
          Bạn đang trải nghiệm chế độ độc lập của XONE World 3D. Khi tích hợp vào xone.vn, thao tác
          này sẽ điều hướng trực tiếp trong ứng dụng qua bộ định tuyến SPA.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-400" />
                <span>Sao chép URL</span>
              </>
            )}
          </button>

          <a
            href={fullUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
          >
            <span>Mở trên xone.vn</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
