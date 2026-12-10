import type {
  AiToolItem,
  B2bIndustrySlug,
  B2bPlanTier,
  B2bSampleGenre,
  B2bSampleTrack,
  B2bSpaceSegment,
  BillingCycleOption,
  GameHubItem,
  LicenseTier,
  PlatformStat,
  TimeOfDaySlot,
  ZoneDefinition,
  ZoneId,
} from './types';

export const XONE_BRAND = {
  title: 'XONE World 3D',
  subtitle: 'Tổ Hợp Trải Nghiệm Tương Tác XONE Media',
  originDate: 'Khởi đầu 03/07/2026',
  domain: 'https://xone.vn',
  aiTransparencyStatement:
    'Âm nhạc được sản xuất với sự hỗ trợ của AI — con người lên ý tưởng, định hướng, biên tập và chịu trách nhiệm cuối cùng — thuộc sở hữu và phân phối bởi XONE Media.',
  nonExclusiveNotice:
    'Toàn bộ giấy phép âm nhạc thương mại B2B và giao dịch trên Sàn Nhạc XONE đều là giấy phép sử dụng KHÔNG độc quyền, minh bạch phạm vi khai thác.',
};

export const ZONES: ZoneDefinition[] = [
  {
    id: 'hub',
    shortLabel: 'Trung tâm',
    title: 'Trạm Trung Tâm XONE Media',
    subtitle: 'Tổng quan hệ sinh thái kỹ thuật, âm nhạc và minh bạch sáng tạo',
    accentHex: '#10b981',
    route: '/',
  },
  {
    id: 'b2b_spaces',
    shortLabel: 'Không gian B2B',
    title: 'Giải Pháp Âm Nhạc 11 Ngành Hàng',
    subtitle: 'Âm nhạc thương mại KHÔNG độc quyền thiết kế theo khung giờ và mật độ khách',
    accentHex: '#34d399',
    route: '/giai-phap',
  },
  {
    id: 'audio_studio',
    shortLabel: 'Phòng thu & AI',
    title: 'XONE Audio Studio & 8 Công Cụ AI',
    subtitle: 'Xử lý hoàn toàn cục bộ trên trình duyệt — tệp gốc không rời khỏi thiết bị',
    accentHex: '#2dd4bf',
    route: '/audio-studio',
  },
  {
    id: 'ai_market',
    shortLabel: 'Sàn Nhạc & AI',
    title: 'Sáng Tạo AI & Sàn Nhạc Không Độc Quyền',
    subtitle: 'Chấm điểm AI Critic 11 tiêu chí, 4 gói cấp phép minh bạch và hệ sinh thái ứng dụng',
    accentHex: '#10b981',
    route: '/san-nhac',
  },
  {
    id: 'ben_trong_dong',
    shortLabel: 'Bến Trống Đồng',
    title: 'Bến Trống Đồng 3D & Phòng Giải Trí',
    subtitle: 'Di sản Lạc Việt tương tác 3D cùng 6 tựa trò chơi cộng đồng XONE',
    accentHex: '#facc15',
    route: '/giai-tri',
  },
];

export const ZONE_MAP: Record<ZoneId, ZoneDefinition> = ZONES.reduce(
  (acc, zone) => {
    acc[zone.id] = zone;
    return acc;
  },
  {} as Record<ZoneId, ZoneDefinition>,
);

export const PLATFORM_STATS: PlatformStat[] = [
  { label: 'Lịch sử mã nguồn', value: '6.500+', detail: 'commits tích lũy' },
  { label: 'Kiến trúc dịch vụ', value: '70', detail: 'module API' },
  { label: 'Lược đồ dữ liệu', value: '417', detail: 'migrations' },
  { label: 'Giao diện Web', value: '290', detail: 'trang web' },
  { label: 'Ứng dụng di động', value: '193', detail: 'tệp Flutter' },
  { label: 'Kiểm thử tự động', value: '3.582', detail: 'tệp kiểm thử' },
];

export const TIME_OF_DAY_SLOTS: Array<{
  slot: TimeOfDaySlot;
  label: string;
  atmosphere: string;
  bpmOffset: number;
  skyHex: string;
  sunHex: string;
  sunIntensity: number;
  ambientHex: string;
}> = [
  {
    slot: '07:00',
    label: 'Sáng sớm',
    atmosphere: 'Ánh nắng ban mai nhẹ, nhịp điệu khởi động trong trẻo',
    bpmOffset: -6,
    skyHex: '#112236',
    sunHex: '#fde68a',
    sunIntensity: 1.55,
    ambientHex: '#64748b',
  },
  {
    slot: '12:00',
    label: 'Giữa trưa',
    atmosphere: 'Ánh sáng trung tính rõ nét, tiết tấu cân bằng giữ nhịp phục vụ',
    bpmOffset: 0,
    skyHex: '#0d1c2e',
    sunHex: '#f8fafc',
    sunIntensity: 1.75,
    ambientHex: '#7dd3fc',
  },
  {
    slot: '16:00',
    label: 'Chiều vàng',
    atmosphere: 'Nắng hổ phách ấm áp, âm sắc giàu nhạc tính và thư thái',
    bpmOffset: -2,
    skyHex: '#161729',
    sunHex: '#fbbf24',
    sunIntensity: 1.45,
    ambientHex: '#f59e0b',
  },
  {
    slot: '20:00',
    label: 'Tối lung linh',
    atmosphere: 'Đèn ấm pha sắc ngọc lục bảo, chiều sâu không gian buổi tối',
    bpmOffset: 6,
    skyHex: '#070d16',
    sunHex: '#34d399',
    sunIntensity: 1.05,
    ambientHex: '#10b981',
  },
];

export const B2B_SPACES: B2bSpaceSegment[] = [
  {
    slug: 'cafe',
    name: 'Quán cafe & trà sữa',
    bpmRange: '82–112 BPM',
    minBpm: 82,
    maxBpm: 112,
    defaultBpm: 96,
    genres: ['Acoustic', 'Chill', 'Lo-fi', 'Jazz nhẹ'],
    instruments: ['Guitar mộc', 'Rhodes điện', 'Brush trống nhẹ', 'Bass ấm'],
    moodDirection: 'Gần gũi, kéo dài thời gian lưu lại và giữ độ rõ hội thoại',
    lightingTintHex: '#f59e0b',
    route: '/giai-phap/cafe',
    musicalScale: [261.63, 293.66, 329.63, 392.0, 440.0, 493.88],
    grooveStyle: 'chill',
  },
  {
    slug: 'nha-hang',
    name: 'Nhà hàng',
    bpmRange: '78–110 BPM',
    minBpm: 78,
    maxBpm: 110,
    defaultBpm: 92,
    genres: ['Acoustic', 'Jazz', 'Bossa Nova', 'Pop nhẹ'],
    instruments: ['Guitar dây nylon', 'Piano nhẹ', 'Double bass', 'Bộ gõ Bossa'],
    moodDirection: 'Tinh tế, tôn trải nghiệm ẩm thực mà không lấn át cuộc trò chuyện',
    lightingTintHex: '#fbbf24',
    route: '/giai-phap/nha-hang',
    musicalScale: [246.94, 293.66, 329.63, 369.99, 440.0, 493.88],
    grooveStyle: 'bossa',
  },
  {
    slug: 'bar-pub',
    name: 'Bar, pub & lounge',
    bpmRange: '108–132 BPM',
    minBpm: 108,
    maxBpm: 132,
    defaultBpm: 120,
    genres: ['EDM', 'Deep House', 'Nu-Disco', 'Remix'],
    instruments: ['Synth bass dày', 'Kick 4/4', 'Hi-hat mở', 'Pad không gian'],
    moodDirection: 'Nâng năng lượng theo khung giờ tối, tạo chất xúc tác kết nối',
    lightingTintHex: '#10b981',
    route: '/giai-phap/bar-pub',
    musicalScale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0],
    grooveStyle: 'house',
  },
  {
    slug: 'spa',
    name: 'Spa & salon',
    bpmRange: '55–82 BPM',
    minBpm: 55,
    maxBpm: 82,
    defaultBpm: 68,
    genres: ['Ambient', 'Piano thiền', 'Nhạc cụ dân tộc nhẹ'],
    instruments: ['Piano vang dịu', 'Đàn tranh mềm', 'Pad thở chậm', 'Chuông gió'],
    moodDirection: 'Thả lỏng nhịp thở, giảm tạp âm và tạo cảm giác an yên sâu',
    lightingTintHex: '#2dd4bf',
    route: '/giai-phap/spa',
    musicalScale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    grooveStyle: 'ambient',
  },
  {
    slug: 'gym',
    name: 'Gym & phòng tập',
    bpmRange: '118–150 BPM',
    minBpm: 118,
    maxBpm: 150,
    defaultBpm: 132,
    genres: ['EDM', 'Bass House', 'Hip-hop', 'Trap'],
    instruments: ['Sub-bass lực', 'Kick đanh', 'Lead synth sắc', 'Snare cắt gọn'],
    moodDirection: 'Duy trì xung lực vận động, kích thích nhịp tim và sức bền',
    lightingTintHex: '#ef4444',
    route: '/giai-phap/gym',
    musicalScale: [220.0, 246.94, 261.63, 329.63, 349.23, 440.0],
    grooveStyle: 'energetic',
  },
  {
    slug: 'khach-san',
    name: 'Khách sạn & homestay',
    bpmRange: '68–108 BPM',
    minBpm: 68,
    maxBpm: 108,
    defaultBpm: 86,
    genres: ['Lounge', 'Neo-Classical', 'Acoustic'],
    instruments: ['Grand piano', 'Dàn dây mềm', 'Guitar sạch', 'Percussion tinh giản'],
    moodDirection: 'Sang trọng, đón tiếp thanh lịch từ sảnh lễ tân đến khu nghỉ dưỡng',
    lightingTintHex: '#fde047',
    route: '/giai-phap/khach-san',
    musicalScale: [261.63, 293.66, 329.63, 392.0, 440.0, 493.88],
    grooveStyle: 'classical',
  },
  {
    slug: 'tre-em-edutainment',
    name: 'Khu vui chơi & Edutainment trẻ em',
    bpmRange: '100–126 BPM',
    minBpm: 100,
    maxBpm: 126,
    defaultBpm: 112,
    genres: ['Pop vui tươi', 'Marimba', 'Acoustic'],
    instruments: ['Marimba gỗ', 'Ukulele', 'Clap nhẹ', 'Glockenspiel trong'],
    moodDirection: 'Tươi sáng, thân thiện thính giác trẻ nhỏ, khơi gợi khám phá',
    lightingTintHex: '#38bdf8',
    route: '/giai-phap/tre-em-edutainment',
    musicalScale: [261.63, 293.66, 329.63, 349.23, 392.0, 440.0],
    grooveStyle: 'chill',
  },
  {
    slug: 'mice-su-kien',
    name: 'MICE, tiệc cưới & sự kiện doanh nghiệp',
    bpmRange: '88–120 BPM',
    minBpm: 88,
    maxBpm: 120,
    defaultBpm: 102,
    genres: ['Orchestral Pop', 'Piano', 'String'],
    instruments: ['Dàn dây giao hưởng', 'Piano hòa tấu', 'Timpani êm', 'Harp'],
    moodDirection: 'Trang trọng, dẫn dắt cảm xúc từng phân đoạn đón khách đến vinh danh',
    lightingTintHex: '#facc15',
    route: '/giai-phap/mice-su-kien',
    musicalScale: [293.66, 329.63, 369.99, 440.0, 493.88, 554.37],
    grooveStyle: 'classical',
  },
  {
    slug: 'tiem-banh-tra-chieu',
    name: 'Tiệm bánh & salon trà chiều',
    bpmRange: '82–110 BPM',
    minBpm: 82,
    maxBpm: 110,
    defaultBpm: 94,
    genres: ['Chanson', 'Valse', 'Acoustic ngọt dịu'],
    instruments: ['Accordion êm', 'Guitar mộc', 'Piano nhẹ', 'Cello ấm'],
    moodDirection: 'Lãng mạn, ngọt ngào hương vị thủ công và nhịp sống chậm',
    lightingTintHex: '#fb923c',
    route: '/giai-phap/tiem-banh-tra-chieu',
    musicalScale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    grooveStyle: 'bossa',
  },
  {
    slug: 'barbershop',
    name: "Barbershop & Gentlemen's lounge",
    bpmRange: '88–115 BPM',
    minBpm: 88,
    maxBpm: 115,
    defaultBpm: 100,
    genres: ['Blues', 'Neo-Soul', 'Funk'],
    instruments: ['Guitar điện sạch', 'Bass đánh groove', 'Rhodes ấm', 'Snare giòn'],
    moodDirection: 'Lịch lãm, cá tính cổ điển pha chất đương đại đầy tự tin',
    lightingTintHex: '#d97706',
    route: '/giai-phap/barbershop',
    musicalScale: [220.0, 261.63, 293.66, 311.13, 329.63, 392.0],
    grooveStyle: 'funk',
  },
  {
    slug: 'gallery-bao-tang',
    name: 'Gallery & bảo tàng đương đại',
    bpmRange: '55–85 BPM',
    minBpm: 55,
    maxBpm: 85,
    defaultBpm: 70,
    genres: ['Minimalist', 'Ambient', 'Soundscape'],
    instruments: ['Piano tối giản', 'Cello ngân', 'Synth texture', 'Âm sắc không gian'],
    moodDirection: 'Tĩnh tại, tạo khoảng thở thẩm mỹ để người xem tập trung vào tác phẩm',
    lightingTintHex: '#94a3b8',
    route: '/giai-phap/gallery-bao-tang',
    musicalScale: [246.94, 293.66, 329.63, 369.99, 440.0, 493.88],
    grooveStyle: 'ambient',
  },
];

export const B2B_SPACE_MAP: Record<B2bIndustrySlug, B2bSpaceSegment> = B2B_SPACES.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<B2bIndustrySlug, B2bSpaceSegment>,
);

export const B2B_SAMPLE_GENRE_FILTERS: Array<{ id: B2bSampleGenre; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'lo-fi', label: 'Lo-fi' },
  { id: 'ambient', label: 'Ambient' },
  { id: 'edm', label: 'EDM' },
  { id: 'acoustic', label: 'Acoustic' },
];

export const B2B_SAMPLE_TRACKS: B2bSampleTrack[] = [
  {
    id: 'lofi-pho-co',
    title: 'Chiều Mưa Phố Cổ',
    genre: 'lo-fi',
    genreLabel: 'Lo-fi',
    bpm: 94,
    durationLabel: '02:48',
    industrySlug: 'cafe',
    timeOfDay: '16:00',
    moodNote: 'Rhodes ấm & nhịp brush êm cho quán cafe giờ chiều',
  },
  {
    id: 'lofi-tra-chieu',
    title: 'Góc Bánh & Tách Trà Ấm',
    genre: 'lo-fi',
    genreLabel: 'Lo-fi',
    bpm: 92,
    durationLabel: '03:04',
    industrySlug: 'tiem-banh-tra-chieu',
    timeOfDay: '16:00',
    moodNote: 'Tiết tấu chậm nhẹ, giữ không gian trò chuyện dễ chịu',
  },
  {
    id: 'ambient-huong-tram',
    title: 'Hương Trầm An Yên',
    genre: 'ambient',
    genreLabel: 'Ambient',
    bpm: 66,
    durationLabel: '03:32',
    industrySlug: 'spa',
    timeOfDay: '16:00',
    moodNote: 'Đàn tranh mềm, piano vang dịu giúp thả lỏng sâu tại spa',
  },
  {
    id: 'ambient-bao-tang',
    title: 'Khoảng Lặng Đương Đại',
    genre: 'ambient',
    genreLabel: 'Ambient',
    bpm: 70,
    durationLabel: '03:18',
    industrySlug: 'gallery-bao-tang',
    timeOfDay: '12:00',
    moodNote: 'Cello ngân tối giản tạo chiều sâu thẩm mỹ cho triển lãm',
  },
  {
    id: 'edm-ngoc-luc-bao',
    title: 'Sắc Đêm Ngọc Lục Bảo',
    genre: 'edm',
    genreLabel: 'EDM',
    bpm: 126,
    durationLabel: '02:56',
    industrySlug: 'bar-pub',
    timeOfDay: '20:00',
    moodNote: 'Deep House & synth bass dày nâng nhiệt lounge buổi tối',
  },
  {
    id: 'edm-nhip-tim',
    title: 'Xung Nhịp Bứt Phá',
    genre: 'edm',
    genreLabel: 'EDM',
    bpm: 132,
    durationLabel: '02:42',
    industrySlug: 'gym',
    timeOfDay: '12:00',
    moodNote: 'Bass House & kick đanh duy trì năng lượng cho phòng tập',
  },
  {
    id: 'acoustic-nang-som',
    title: 'Nắng Sớm Vườn Cafe',
    genre: 'acoustic',
    genreLabel: 'Acoustic',
    bpm: 90,
    durationLabel: '02:52',
    industrySlug: 'cafe',
    timeOfDay: '07:00',
    moodNote: 'Guitar mộc trong trẻo khởi động buổi sáng đầy sức sống',
  },
  {
    id: 'acoustic-ban-tiec',
    title: 'Hòa Tấu Ánh Nến Bossa',
    genre: 'acoustic',
    genreLabel: 'Acoustic',
    bpm: 98,
    durationLabel: '03:12',
    industrySlug: 'nha-hang',
    timeOfDay: '20:00',
    moodNote: 'Guitar dây nylon & piano nhẹ nâng tầm trải nghiệm ẩm thực',
  },
  {
    id: 'acoustic-sanh-don',
    title: 'Sảnh Đón Thanh Lịch',
    genre: 'acoustic',
    genreLabel: 'Acoustic',
    bpm: 86,
    durationLabel: '03:20',
    industrySlug: 'khach-san',
    timeOfDay: '12:00',
    moodNote: 'Grand piano kết hợp guitar sạch cho sảnh khách sạn',
  },
];

export const B2B_PLANS: B2bPlanTier[] = [
  {
    id: 'co-ban',
    name: 'Cơ bản',
    monthlyPricePerLocation: 99000,
    priceLabel: '99.000đ',
    highlight: 'Danh sách phát chuẩn ngành, giấy phép KHÔNG độc quyền theo điểm bán',
  },
  {
    id: 'tieu-chuan',
    name: 'Tiêu chuẩn',
    monthlyPricePerLocation: 149000,
    priceLabel: '149.000đ',
    highlight: 'Tự động đổi nhịp 4 khung giờ trong ngày + lịch phát theo mùa',
  },
  {
    id: 'cao-cap',
    name: 'Cao cấp',
    monthlyPricePerLocation: 249000,
    priceLabel: '249.000đ',
    highlight: 'Quản lý chuỗi nhiều điểm bán, chèn thông điệp âm thanh & báo cáo phát',
  },
];

export const BILLING_CYCLES: BillingCycleOption[] = [
  { months: 1, label: '1 tháng', discountPercent: 0 },
  { months: 3, label: '3 tháng', discountPercent: 10 },
  { months: 6, label: '6 tháng', discountPercent: 20 },
  { months: 12, label: '12 tháng', discountPercent: 25 },
];

export function calculateB2bPricing(
  locations: number,
  plan: B2bPlanTier,
  cycle: BillingCycleOption,
): {
  monthlyBeforeDiscount: number;
  monthlyAfterDiscount: number;
  cycleTotalVnd: number;
  savedVnd: number;
} {
  const safeLocations = Math.max(1, Math.min(20, Math.round(locations)));
  const monthlyBeforeDiscount = safeLocations * plan.monthlyPricePerLocation;
  const discountRatio = (100 - cycle.discountPercent) / 100;
  const monthlyAfterDiscount = Math.round(monthlyBeforeDiscount * discountRatio);
  const fullCycleTotal = monthlyBeforeDiscount * cycle.months;
  const cycleTotalVnd = Math.round(fullCycleTotal * discountRatio);
  const savedVnd = fullCycleTotal - cycleTotalVnd;

  return {
    monthlyBeforeDiscount,
    monthlyAfterDiscount,
    cycleTotalVnd,
    savedVnd,
  };
}

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
}

export const ON_DEVICE_AI_TOOLS: AiToolItem[] = [
  {
    id: 'audio-studio',
    name: 'XONE Audio Studio (DAW Web)',
    subtitle: 'Dựng track, cắt ghép, phối khí đa rãnh ngay trên trình duyệt',
    category: 'audio',
    route: '/audio-studio',
    badgeText: 'DAW cục bộ',
  },
  {
    id: 'stem-separator',
    name: 'Tách 4 Stems AI',
    subtitle: 'HTDemucs WebGPU/WASM tách Giọng hát, Trống, Bass, Nhạc cụ',
    category: 'audio',
    route: '/ai/cong-cu/tach-nhac-cu',
    badgeText: 'WebGPU / WASM',
  },
  {
    id: 'mastermix',
    name: 'Master bài hát chuyên nghiệp',
    subtitle: 'Chuẩn hóa độ lớn BS.1770-5, kiểm soát True Peak và độ rộng stereo',
    category: 'audio',
    route: '/mastermix',
    badgeText: 'BS.1770-5',
  },
  {
    id: 'ky-am',
    name: 'XONE Ký Âm',
    subtitle: 'Chuyển bản thu sang Lead Sheet tiếng Việt có hợp âm và tiết tấu',
    category: 'audio',
    route: '/ky-am',
    badgeText: 'Lead Sheet VN',
  },
  {
    id: 'upscale',
    name: 'Nâng cấp ảnh AI',
    subtitle: 'Tăng độ phân giải bìa đĩa và ấn phẩm trực tiếp bằng GPU máy bạn',
    category: 'visual',
    route: '/ai/cong-cu/upscale',
    badgeText: 'Xử lý tại máy',
  },
  {
    id: 'remove-background',
    name: 'Tách nền ảnh AI',
    subtitle: 'Tách chủ thể nghệ sĩ, sản phẩm cho poster và ảnh bìa trong vài giây',
    category: 'visual',
    route: '/ai/cong-cu/remove-background',
    badgeText: 'Không tải lên',
  },
  {
    id: 'image-editor',
    name: 'Cắt, đổi khổ & nén ảnh',
    subtitle: 'Chuẩn hóa nhanh tỷ lệ 1:1, 16:9, 9:16 với dung lượng tối ưu',
    category: 'visual',
    route: '/ai/cong-cu/image-editor',
    badgeText: 'Ảnh bìa & Social',
  },
  {
    id: 'video-editor',
    name: 'Cắt, nén & đổi khổ video',
    subtitle: 'Biên tập nhanh clip ngắn, nén mượt ngay trong trình duyệt',
    category: 'visual',
    route: '/ai/cong-cu/video-editor',
    badgeText: 'Video cục bộ',
  },
];

export const MARKETPLACE_LICENSE_TIERS: LicenseTier[] = [
  {
    id: 'creator-1-kenh',
    name: 'Creator 1 kênh',
    priceVnd: 79000,
    priceLabel: '79.000đ',
    summary: 'Video trên 1 kênh YouTube/TikTok/Facebook/Instagram đã khai.',
    legalNote: 'Giấy phép KHÔNG độc quyền, sử dụng theo phạm vi 1 kênh đã đăng ký.',
  },
  {
    id: 'co-ban',
    name: 'Cơ bản',
    priceVnd: 290000,
    priceLabel: '290.000đ',
    summary: 'Dùng trong 1 sản phẩm, dự án truyền thông hoặc 1 kênh nội dung.',
    legalNote: 'Giấy phép KHÔNG độc quyền, cấp biên nhận điện tử rõ phạm vi.',
  },
  {
    id: 'mo-rong',
    name: 'Mở rộng',
    priceVnd: 1900000,
    priceLabel: '1.900.000đ',
    summary: 'Nhiều kênh và nhiều sản phẩm thương mại thuộc cùng một chủ thể.',
    legalNote: 'Giấy phép KHÔNG độc quyền cho hệ sinh thái nội dung của cùng chủ thể.',
  },
  {
    id: 'uu-tien-khai-thac',
    name: 'Ưu tiên khai thác',
    priceVnd: 9900000,
    priceLabel: '9.900.000đ',
    summary: 'Ngừng niêm yết công khai bản nhạc trên Sàn Nhạc sau khi giao dịch hoàn tất.',
    legalNote:
      'Bài rời sàn sau khi bán, vẫn không độc quyền tuyệt đối và không ảnh hưởng hợp đồng B2B đã ký.',
    isTopTier: true,
  },
];

export const ENTERTAINMENT_HUB_GAMES: GameHubItem[] = [
  {
    id: 'ben-trong-dong',
    name: 'Bến Trống Đồng 3D (Lời Thề Mùa Nước Lên)',
    subtitle: 'Không gian di sản Lạc Việt 3D xây dựng từ đam mê văn hóa, âm nhạc và cộng đồng',
    route: '/giai-tri/ben-trong-dong',
    featured: true,
  },
  {
    id: 'khu-vuon',
    name: 'Khu Vườn Chill 3D',
    subtitle: 'Góc chăm cây thư giãn kết hợp âm nhạc êm dịu theo nhịp ngày đêm',
    route: '/giai-tri/khu-vuon',
  },
  {
    id: 'co-tuong',
    name: 'Cờ Tướng · Cờ Úp · Cờ Thế 3D',
    subtitle: 'Bàn cờ gỗ trầm ấm, luyện thế cờ kinh điển và giao lưu nhẹ nhàng',
    route: '/giai-tri/co-tuong',
  },
  {
    id: 'co-caro',
    name: 'Cờ Caro & Gomoku 3D',
    subtitle: 'Ván đấu trí nhanh gọn, luật rõ ràng trên mặt bàn 3D tinh tế',
    route: '/giai-tri/co-caro',
  },
  {
    id: 'noi-hinh',
    name: 'XONE Nối Hình 2D/3D (420 màn)',
    subtitle: '420 màn thử thách phản xạ quan sát với hiệu ứng âm thanh sinh động',
    route: '/giai-tri/noi-hinh',
  },
  {
    id: 'rhythm',
    name: 'Xone Rhythm (4 làn nhịp điệu)',
    subtitle: 'Cảm thụ phách nhạc 4 làn cùng kho giai điệu chọn lọc từ XONE Media',
    route: '/rhythm',
  },
];

export const AI_CRITIC_CRITERIA: string[] = [
  'Cấu trúc đoạn nối',
  'Độ bắt tai điệp khúc',
  'Mạch cảm xúc lời Việt',
  'Cân bằng hòa âm',
  'Độ sạch dải tần',
  'Tiết tấu phù hợp mục đích',
  'Điểm nhấn mở đầu 8 giây',
  'Không gian phối khí',
  'Độ rõ giọng hát chính',
  'Tính ứng dụng video ngắn',
  'Độ đồng nhất phong cách',
];

export interface SimulatedTrackConcept {
  id: string;
  title: string;
  style: string;
  bpm: number;
  keySignature: string;
  overallScore: number;
  summary: string;
  criteriaScores: Array<{ label: string; score: number }>;
}

export function simulateAiCritic(ideaPrompt: string): SimulatedTrackConcept[] {
  const clean = ideaPrompt.trim() || 'Chiều mưa Sài Gòn bên quán cafe gỗ ấm';
  let seed = 0;
  for (let i = 0; i < clean.length; i += 1) {
    seed = (seed * 31 + clean.charCodeAt(i)) % 9973;
  }

  const makeScores = (offset: number) =>
    AI_CRITIC_CRITERIA.map((label, idx) => {
      const val = 81 + ((seed + idx * 17 + offset * 29) % 16);
      return { label, score: Math.min(97, val) };
    });

  const scoresA = makeScores(1);
  const scoresB = makeScores(4);
  const avgA = Math.round(scoresA.reduce((s, x) => s + x.score, 0) / scoresA.length);
  const avgB = Math.round(scoresB.reduce((s, x) => s + x.score, 0) / scoresB.length);

  const shortTopic = clean.length > 34 ? `${clean.slice(0, 34).trim()}…` : clean;

  return [
    {
      id: 'concept-a',
      title: `Phiên bản A · ${shortTopic}`,
      style: 'Indie Pop Acoustic · Gần gũi, dễ nhớ điệp khúc',
      bpm: 94 + (seed % 14),
      keySignature: seed % 2 === 0 ? 'G Trưởng' : 'D Trưởng',
      overallScore: avgA,
      summary: 'Mở đầu bằng guitar mộc và Rhodes êm, đẩy cao trào sáng ở giây thứ 28.',
      criteriaScores: scoresA,
    },
    {
      id: 'concept-b',
      title: `Phiên bản B · ${shortTopic}`,
      style: 'Cinematic Chill · Giàu chiều sâu hình ảnh 9:16',
      bpm: 84 + ((seed + 7) % 16),
      keySignature: seed % 2 === 0 ? 'E Thứ' : 'A Thứ',
      overallScore: avgB,
      summary: 'Không gian dàn dây mỏng kết hợp beat điện tử mềm, hợp dựng MV ngắn & karaoke.',
      criteriaScores: scoresB,
    },
  ];
}
