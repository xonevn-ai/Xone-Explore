import type { TourChapter } from './types';

export const TOUR_TOTAL_DURATION_SEC = 60;

export const TOUR_CHAPTERS: TourChapter[] = [
  {
    id: 'chapter-hub',
    zone: 'hub',
    startSec: 0,
    endSec: 10,
    chapterLabel: 'Chương 1 · 00s – 10s',
    headline: 'XONE World 3D — Tổ hợp trải nghiệm XONE Media',
    subtitle:
      'Khởi đầu từ 03/07/2026 với hơn 6.500 commits, 70 module API và triết lý âm nhạc minh bạch: AI hỗ trợ, con người định hướng và chịu trách nhiệm cuối cùng.',
  },
  {
    id: 'chapter-b2b',
    zone: 'b2b_spaces',
    startSec: 10,
    endSec: 24,
    chapterLabel: 'Chương 2 · 10s – 24s',
    headline: 'Giải pháp âm nhạc cho 11 ngành hàng không gian',
    subtitle:
      'Từ quán cafe, nhà hàng, spa đến bảo tàng đương đại — nhịp BPM và sắc đèn tự động chuyển mượt theo 4 khung giờ cùng giấy phép thương mại KHÔNG độc quyền.',
    b2bIndustry: 'cafe',
    timeOfDay: '16:00',
  },
  {
    id: 'chapter-studio',
    zone: 'audio_studio',
    startSec: 24,
    endSec: 36,
    chapterLabel: 'Chương 3 · 24s – 36s',
    headline: 'XONE Audio Studio & 8 công cụ AI chạy cục bộ',
    subtitle:
      'Tách 4 stems HTDemucs, Master chuẩn BS.1770-5 và XONE Ký Âm xử lý hoàn toàn trên trình duyệt — tệp âm thanh và hình ảnh không rời khỏi thiết bị của bạn.',
    masterEnabled: true,
  },
  {
    id: 'chapter-market',
    zone: 'ai_market',
    startSec: 36,
    endSec: 48,
    chapterLabel: 'Chương 4 · 36s – 48s',
    headline: 'Sáng tạo AI Critic 11 tiêu chí & Sàn Nhạc minh bạch',
    subtitle:
      'Thẩm định ý tưởng bài hát, chuyển sang Karaoke 9:16 hoặc MV Studio, và cấp phép rõ ràng với 4 gói không độc quyền từ 79.000đ đến 9.900.000đ.',
  },
  {
    id: 'chapter-heritage',
    zone: 'ben_trong_dong',
    startSec: 48,
    endSec: 60,
    chapterLabel: 'Chương 5 · 48s – 60s',
    headline: 'Bến Trống Đồng 3D & 6 trò chơi Phòng Giải Trí',
    subtitle:
      'Gìn giữ vẻ đẹp thủ công trống đồng Đông Sơn, mái nhà sàn Lạc Việt và âm hưởng dân tộc bằng Three.js cùng sự góp ý chân thành từ cộng đồng.',
  },
];

export function getTourChapterAt(elapsedSec: number): TourChapter {
  const clamped = Math.max(0, Math.min(TOUR_TOTAL_DURATION_SEC - 0.01, elapsedSec));
  return (
    TOUR_CHAPTERS.find((chapter) => clamped >= chapter.startSec && clamped < chapter.endSec) ??
    TOUR_CHAPTERS[TOUR_CHAPTERS.length - 1]
  );
}
