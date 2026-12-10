import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { XONE_ORIGIN } from '../core/safeUrl';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class XoneWorldErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Keep public demo resilient without exposing noisy internals to visitors.
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#070d16] p-6 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-[#0b1320] p-6 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 font-mono-num text-lg font-bold text-emerald-400">
            X
          </div>
          <h1 className="mt-4 text-base font-bold text-white">
            Không gian 3D tạm thời gặp sự cố hiển thị
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Trình duyệt hoặc card đồ họa vừa tạm gián đoạn khung cảnh WebGL. Bạn có thể tải lại
            trang hoặc truy cập trực tiếp hệ sinh thái XONE Media tại xone.vn.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-400/50 hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
              <span>Tải lại trải nghiệm</span>
            </button>
            <a
              href={XONE_ORIGIN}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <span>Mở xone.vn</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }
}
