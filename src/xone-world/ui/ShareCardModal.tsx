import { Download, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  downloadCanvasAsPng,
  renderPersonaShareCard,
} from '../core/shareCardCanvas';
import type { MusicPersonaResult, ShareCardAspect } from '../core/types';

interface ShareCardModalProps {
  persona: MusicPersonaResult | null;
  onClose: () => void;
  onExported: (aspect: ShareCardAspect) => void;
}

export function ShareCardModal({
  persona,
  onClose,
  onExported,
}: ShareCardModalProps) {
  const [aspect, setAspect] = useState<ShareCardAspect>('1:1');
  const [displayName, setDisplayName] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!persona) return;
    const canvas = renderPersonaShareCard(persona, aspect, displayName);
    setPreviewUrl(canvas.toDataURL('image/png'));
  }, [persona, aspect, displayName]);

  if (!persona) return null;

  const handleDownload = () => {
    const canvas = renderPersonaShareCard(persona, aspect, displayName);
    const suffix = aspect === '1:1' ? '1x1' : '9x16';
    downloadCanvasAsPng(canvas, `xone-ban-sac-am-nhac-${persona.id}-${suffix}.png`);
    onExported(aspect);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-card-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-500/30 bg-[#0b1320] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 px-5 py-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400">
              Xuất thẻ chia sẻ độ phân giải cao (Canvas 2D cục bộ)
            </p>
            <h3 id="share-card-title" className="mt-0.5 text-base font-bold text-white">
              {persona.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 text-slate-300 hover:border-slate-500 hover:text-white"
            aria-label="Đóng trình xuất thẻ chia sẻ"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="xone-scroll grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 sm:grid-cols-12">
          {/* Controls */}
          <div className="space-y-4 sm:col-span-5">
            <div>
              <label
                htmlFor="share-display-name"
                className="block text-xs font-semibold text-slate-200"
              >
                Tên hiển thị trên thẻ (tùy chọn)
              </label>
              <input
                id="share-display-name"
                type="text"
                maxLength={32}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ví dụ: Minh Anh hoặc tên quán..."
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-700 bg-[#070d16] px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Chỉ vẽ trực tiếp trên trình duyệt của bạn, không gửi dữ liệu cá nhân ra ngoài.
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-200">Khổ ảnh xuất PNG</div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['1:1', '9:16'] as ShareCardAspect[]).map((ratio) => {
                  const active = aspect === ratio;
                  return (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspect(ratio)}
                      className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-3 py-2 transition-colors ${
                        active
                          ? 'border-emerald-400/60 bg-emerald-500/20 text-white'
                          : 'border-slate-800 bg-[#070d16] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span className="font-mono-num text-xs font-bold">{ratio}</span>
                      <span className="text-[10px] text-slate-400">
                        {ratio === '1:1' ? 'Bài đăng 1080×1080' : 'Reels / Story 1080×1920'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <Download className="h-4 w-4" />
              <span>{downloaded ? 'Đã tải ảnh PNG xuống máy' : `Tải ảnh PNG (${aspect})`}</span>
            </button>
          </div>

          {/* Live Canvas Preview */}
          <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-[#070d16] p-3 sm:col-span-7">
            {previewUrl && (
              <img
                src={previewUrl}
                alt={`Xem trước thẻ chia sẻ ${persona.title} khổ ${aspect}`}
                className={`rounded-lg border border-slate-700/70 object-contain shadow-xl ${
                  aspect === '1:1' ? 'max-h-[340px] w-auto' : 'max-h-[380px] w-auto'
                }`}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
