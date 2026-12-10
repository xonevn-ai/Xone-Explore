import type { MusicPersonaResult, QuizQuestion } from './types';

export const IDENTITY_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-space',
    stepNumber: 1,
    prompt: 'Khi bước vào một không gian lý tưởng, điều gì chạm tới bạn đầu tiên?',
    options: [
      {
        id: 'opt-cafe-warm',
        label: 'Ánh đèn vàng ấm và nhịp Acoustic vừa đủ trò chuyện',
        caption: 'Ưa sự tinh tế, ấm cúng và nhịp sống cân bằng',
        personaWeights: { curator_b2b: 3, heritage_keeper: 1 },
      },
      {
        id: 'opt-studio-detail',
        label: 'Độ sạch từng lớp nhạc cụ và chiều sâu âm thanh nổi',
        caption: 'Nhạy bén với phối khí, âm sắc và kỹ thuật phòng thu',
        personaWeights: { studio_architect: 3, creator_spark: 1 },
      },
      {
        id: 'opt-story-hook',
        label: 'Một câu giai điệu ngắn nhưng đọng lại suốt cả ngày',
        caption: 'Thích kể chuyện bằng video, giai điệu và cảm xúc',
        personaWeights: { creator_spark: 3, curator_b2b: 1 },
      },
      {
        id: 'opt-heritage-flow',
        label: 'Âm hưởng mộc mạc gợi nhớ di sản và thiên nhiên Việt',
        caption: 'Trân trọng chiều sâu văn hóa và trải nghiệm thư thái',
        personaWeights: { heritage_keeper: 3, curator_b2b: 1 },
      },
    ],
  },
  {
    id: 'q2-rhythm',
    stepNumber: 2,
    prompt: 'Nhịp độ âm nhạc nào đồng hành cùng bạn nhiều nhất trong ngày?',
    options: [
      {
        id: 'opt-rhythm-dayflow',
        label: 'Chuyển mượt từ sáng nhẹ nhàng sang tối sâu lắng',
        caption: '78–112 BPM linh hoạt theo khung giờ vận hành',
        personaWeights: { curator_b2b: 3, heritage_keeper: 1 },
      },
      {
        id: 'opt-rhythm-precise',
        label: 'Chuẩn phách, cân bằng dải trầm – trung – cao rõ ràng',
        caption: 'Tập trung tối đa vào độ trong trẻo chuẩn BS.1770-5',
        personaWeights: { studio_architect: 3 },
      },
      {
        id: 'opt-rhythm-viral',
        label: 'Cao trào rõ rệt ngay 8 giây đầu cho nội dung số',
        caption: '100–128 BPM giàu năng lượng và dễ dựng nhịp cắt',
        personaWeights: { creator_spark: 3 },
      },
      {
        id: 'opt-rhythm-calm',
        label: 'Khoan thai, giàu ngân vang giúp tâm trí lắng lại',
        caption: '58–88 BPM êm dịu, giàu chất thiền và thủ công',
        personaWeights: { heritage_keeper: 3, studio_architect: 1 },
      },
    ],
  },
  {
    id: 'q3-goal',
    stepNumber: 3,
    prompt: 'Nếu có thể tạo ngay một dấu ấn cùng XONE Media hôm nay, bạn sẽ chọn?',
    options: [
      {
        id: 'opt-goal-venue',
        label: 'Thiết kế bản sắc âm nhạc cho quán hoặc thương hiệu',
        caption: 'Giấy phép thương mại KHÔNG độc quyền, vận hành ổn định',
        personaWeights: { curator_b2b: 4 },
      },
      {
        id: 'opt-goal-master',
        label: 'Tách stem, ký âm và master bản thu ngay trên trình duyệt',
        caption: 'Riêng tư tuyệt đối, tệp âm thanh ở lại trên thiết bị',
        personaWeights: { studio_architect: 4 },
      },
      {
        id: 'opt-goal-market',
        label: 'Chấm điểm ý tưởng bài hát và chọn gói nhạc cho kênh',
        caption: 'Tối ưu quy trình sáng tạo từ bản nháp đến phát hành',
        personaWeights: { creator_spark: 4 },
      },
      {
        id: 'opt-goal-culture',
        label: 'Dạo bước trong không gian di sản 3D và thử game cộng đồng',
        caption: 'Khám phá Bến Trống Đồng 3D và góp ý cùng đội ngũ',
        personaWeights: { heritage_keeper: 4 },
      },
    ],
  },
];

export const MUSIC_PERSONAS: Record<string, MusicPersonaResult> = {
  curator_b2b: {
    id: 'curator_b2b',
    title: 'Kiến Trúc Sư Không Gian Âm Thanh',
    tagline: 'Biến từng khung giờ đón khách thành trải nghiệm thương hiệu đáng nhớ',
    description:
      'Bạn có gu thẩm mỹ nhạy bén với bầu không khí và cách âm nhạc dẫn dắt cảm xúc khách hàng. Một danh sách phát chuyển mượt từ 07:00 đến 20:00 cùng giấy phép thương mại không độc quyền minh bạch là nền tảng phù hợp nhất với bạn.',
    bpmSignature: '82 – 112 BPM · Cân bằng hội thoại',
    sonicTraits: ['Acoustic ấm', 'Chuyển nhịp 4 khung giờ', 'Bản sắc không gian'],
    accentHex: '#10b981',
    recommendedRoutes: [
      {
        label: 'Giải pháp âm nhạc Quán cafe & B2B',
        path: '/giai-phap/cafe',
        reason: 'Trải nghiệm danh mục 11 ngành hàng và dự toán chi phí theo điểm bán',
      },
      {
        label: 'Khám phá Sàn Nhạc XONE',
        path: '/san-nhac',
        reason: 'Chọn nhanh bản nhạc cấp phép không độc quyền cho chiến dịch thương hiệu',
      },
    ],
  },
  studio_architect: {
    id: 'studio_architect',
    title: 'Nghệ Nhân Phòng Thu Độc Lập',
    tagline: 'Tôn vinh độ sạch từng lớp nhạc cụ và sự chủ động hoàn toàn trên thiết bị',
    description:
      'Bạn lắng nghe âm nhạc ở tầng sâu kỹ thuật: từ độ nổi của giọng hát, lực đánh của trống đến chuẩn độ lớn BS.1770-5. Bộ 8 công cụ AI chạy trực tiếp trong trình duyệt giúp bạn sáng tác và hậu kỳ mà không cần tải tệp gốc lên máy chủ.',
    bpmSignature: '90 – 124 BPM · Chuẩn -14.0 LUFS',
    sonicTraits: ['Tách 4 Stems HTDemucs', 'Master BS.1770-5', 'Ký Âm tiếng Việt'],
    accentHex: '#2dd4bf',
    recommendedRoutes: [
      {
        label: 'Mở XONE Audio Studio (DAW Web)',
        path: '/audio-studio',
        reason: 'Dựng track, kiểm tra từng stem và hoàn thiện bản phối trực tiếp trên web',
      },
      {
        label: 'Master bài hát chuẩn BS.1770-5',
        path: '/mastermix',
        reason: 'So sánh A/B trực quan và chuẩn hóa độ lớn trước khi phát hành',
      },
    ],
  },
  creator_spark: {
    id: 'creator_spark',
    title: 'Người Kể Chuyện Bằng Giai Điệu Số',
    tagline: 'Bắt trọn cảm xúc chỉ trong vài giây mở đầu cho video và sản phẩm sáng tạo',
    description:
      'Bạn nhìn thế giới qua khung hình 9:16 và những đoạn điệp khúc giàu sức gợi. Sự kết hợp giữa đánh giá AI Critic 11 tiêu chí, Sàn Nhạc linh hoạt từ gói Creator 1 kênh 79.000đ và bộ công cụ biên tập tại chỗ sẽ giúp bạn xuất bản đều đặn.',
    bpmSignature: '98 – 128 BPM · Hook 8 giây đầu',
    sonicTraits: ['AI Critic 11 tiêu chí', 'Karaoke & MV 9:16', 'Creator 1 kênh 79k'],
    accentHex: '#34d399',
    recommendedRoutes: [
      {
        label: 'Sàn Nhạc XONE (Gói từ 79.000đ)',
        path: '/san-nhac',
        reason: 'Lựa chọn nhanh bản nhạc không độc quyền phù hợp kênh nội dung của bạn',
      },
      {
        label: 'Bộ 8 Công Cụ AI Xử Lý Cục Bộ',
        path: '/ai/cong-cu',
        reason: 'Cắt video, tách nền ảnh bìa và làm sạch audio ngay trên máy cá nhân',
      },
    ],
  },
  heritage_keeper: {
    id: 'heritage_keeper',
    title: 'Người Gìn Giữ Nhịp Điệu Di Sản',
    tagline: 'Tìm thấy sự bình yên trong chất liệu văn hóa Việt và không gian tương tác tinh tế',
    description:
      'Bạn bị cuốn hút bởi chiều sâu thủ công, từ hoa văn mặt trời trên trống đồng Đông Sơn đến âm sắc mộc mạc của nhạc cụ dân tộc. Bạn thích những sản phẩm được nuôi dưỡng bằng đam mê cộng đồng và giá trị bền lâu.',
    bpmSignature: '64 – 96 BPM · Ấm áp & Tĩnh tại',
    sonicTraits: ['Di sản Lạc Việt 3D', 'Âm sắc mộc mạc', 'Cộng đồng sáng tạo'],
    accentHex: '#facc15',
    recommendedRoutes: [
      {
        label: 'Trải nghiệm Bến Trống Đồng 3D',
        path: '/giai-tri/ben-trong-dong',
        reason: 'Bước vào không gian Lời Thề Mùa Nước Lên và đóng góp ý kiến cùng XONE',
      },
      {
        label: 'Ghé thăm Phòng Giải Trí XONE',
        path: '/giai-tri',
        reason: 'Thư giãn cùng Khu Vườn Chill 3D, Cờ Tướng 3D và Xone Rhythm',
      },
    ],
  },
};

export function evaluateIdentityQuiz(selectedOptionIds: Record<string, string>): MusicPersonaResult {
  const scores: Record<string, number> = {
    curator_b2b: 0,
    studio_architect: 0,
    creator_spark: 0,
    heritage_keeper: 0,
  };

  for (const question of IDENTITY_QUIZ_QUESTIONS) {
    const pickedId = selectedOptionIds[question.id];
    const option = question.options.find((opt) => opt.id === pickedId);
    if (!option) continue;
    for (const [personaId, weight] of Object.entries(option.personaWeights)) {
      scores[personaId] = (scores[personaId] ?? 0) + weight;
    }
  }

  let bestId = 'curator_b2b';
  let bestScore = -1;
  for (const [personaId, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestId = personaId;
    }
  }

  return MUSIC_PERSONAS[bestId] ?? MUSIC_PERSONAS.curator_b2b;
}
