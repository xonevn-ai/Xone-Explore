import { ArrowUpRight, Compass, HeartHandshake, MessageSquareHeart } from 'lucide-react';
import { ENTERTAINMENT_HUB_GAMES } from '../../core/xoneCatalog';
import { ZoneVisualBanner } from './ZoneVisualBanner';

interface BenTrongDongPanelProps {
  onNavigateRequest: (path: string, title: string, description?: string) => void;
}

export function BenTrongDongPanel({
  onNavigateRequest,
}: BenTrongDongPanelProps) {
  return (
    <div className="space-y-4">
      <ZoneVisualBanner
        src="./images/zone-ben-trong-dong.jpg"
        alt="Game 3D Bến Trống Đồng — Lời Thề Mùa Nước Lên"
        badge="Di sản Lạc Việt 3D"
        caption="Bến Trống Đồng 3D — dự án nguồn cội dân tộc dựng cùng Three.js & AI"
        accent="amber"
      />

      {/* Authentic grassroots heritage story card */}
      <div className="rounded-xl border border-amber-400/35 bg-amber-400/8 p-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
          <HeartHandshake className="h-4 w-4 shrink-0" />
          <span>Câu chuyện Bến Trống Đồng 3D</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-200">
          Bắt đầu từ niềm yêu mến mộc mạc với hoa văn mặt trời trên trống đồng Đông Sơn, mái nhà
          sàn Lạc Việt và âm hưởng sông nước quê hương, đội ngũ XONE từng bước dựng nên thế giới 3D
          này bằng Three.js, sự hỗ trợ của AI và những góp ý rất chân thành từ cộng đồng.
        </p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
          Mỗi chi tiết thủ công — từ tiếng trống ấm áp đến đàn chim Lạc bay vòng thanh bình — đều
          còn đang tiếp tục hoàn thiện mỗi ngày cùng người chơi.
        </p>
      </div>

      {/* 6 Entertainment Hub Games */}
      <div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-white">Phòng Giải Trí · 6 tựa game XONE</span>
          <button
            type="button"
            onClick={() =>
              onNavigateRequest(
                '/giai-tri',
                'Phòng Giải Trí XONE',
                'Tổ hợp 6 trò chơi tương tác thư giãn kết hợp âm nhạc và không gian 3D.',
              )
            }
            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-amber-300 hover:text-amber-200"
          >
            <span>/giai-tri</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>

        <div className="mt-2 space-y-1.5">
          {ENTERTAINMENT_HUB_GAMES.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => onNavigateRequest(game.route, game.name, game.subtitle)}
              className={`group flex w-full min-h-[52px] items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                game.featured
                  ? 'border-amber-400/45 bg-amber-400/10 hover:border-amber-300'
                  : 'border-slate-800 bg-[#070d16]/80 hover:border-emerald-500/40 hover:bg-slate-900'
              }`}
            >
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white group-hover:text-amber-200">
                  {game.name}
                </div>
                <div className="truncate text-[11px] text-slate-400">{game.subtitle}</div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-amber-300" />
            </button>
          ))}
        </div>
      </div>

      {/* Humble Community CTAs */}
      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={() =>
            onNavigateRequest(
              '/giai-tri/ben-trong-dong',
              'Bến Trống Đồng 3D (Lời Thề Mùa Nước Lên)',
              'Dạo bước trong không gian di sản văn hóa, kiến trúc nhà sàn và âm nhạc Đông Sơn 3D.',
            )
          }
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300"
        >
          <Compass className="h-4 w-4" />
          <span>Trải nghiệm Bến Trống Đồng 3D</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onNavigateRequest(
              '/lien-he',
              'Góp ý & Đồng hành cùng XONE',
              'Mọi nhận xét về âm nhạc, kiến trúc di sản 3D và tính năng đều giúp XONE hoàn thiện hơn mỗi ngày.',
            )
          }
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-[#070d16] px-4 py-2.5 text-xs font-semibold text-emerald-200 transition-colors hover:border-emerald-400 hover:bg-emerald-500/10"
        >
          <MessageSquareHeart className="h-4 w-4 text-emerald-400" />
          <span>Góp ý & Đồng hành cùng XONE</span>
        </button>
      </div>
    </div>
  );
}
