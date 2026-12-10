# XONE World 3D — Khám phá hệ sinh thái XONE Media

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Live Showcase](https://img.shields.io/badge/Demo-GitHub%20Pages-0b1320.svg)](https://xonevn-ai.github.io/Xone-Explore/)
[![XONE Official](https://img.shields.io/badge/Trang%20ch%C3%ADnh-xone.vn-10b981.svg)](https://xone.vn)
[![Zero API Key](https://img.shields.io/badge/Ch%E1%BA%A1y%20100%25%20Client-Zero%20API%20Key-facc15.svg)](#ch%E1%BA%A1y-c%E1%BB%A5c-b%E1%BB%99-2-l%E1%BB%87nh)

> **Tổ hợp trải nghiệm tương tác 3D miễn phí (mã nguồn mở MIT)** giới thiệu hệ sinh thái âm nhạc Việt [**XONE Media (`xone.vn`)**](https://xone.vn): nhạc nền thương mại **KHÔNG độc quyền** cho 11 không gian B2B, phòng thu Web Audio & 8 công cụ AI chạy trên thiết bị, quy trình sáng tạo AI minh bạch, Sàn Nhạc và không gian di sản **Bến Trống Đồng 3D**.
>
> *English summary: Open-source interactive 3D showcase built with React 19, TypeScript, Tailwind CSS v4, Three.js, and pure Web Audio API synthesis. Runs 100% client-side with zero API keys or external media dependencies.*

![XONE World 3D — Toàn cảnh đảo nổi tương tác](./docs/images/01-overview-hub.png)

| Grand Piano Lounge & Cổng Art-Deco | Di sản Bến Trống Đồng 3D |
| :---: | :---: |
| ![Không gian B2B Grand Piano Lounge](./docs/images/02-b2b-studio.png) | ![Bến Trống Đồng 3D](./docs/images/03-ben-trong-dong-3d.png) |

---

## 5 Phân khu, 32 Mô hình 3D & 3 Bầu trời 4K trên XONE World 3D

Tích hợp sẵn **32 mô hình `.glb` thật** (gồm **3 linh vật có animation**: Phượng Hoàng bay vỗ cánh, Kỳ Lân, Rùa Thần Quy; Cổng X & biển neon XONE, Grand Piano, Art-Deco Arch, loa Line-Array, máy đĩa than, Đài Hoa Sen, Cổng vòm tre, Trống đồng Đông Sơn, Nhà sàn Lạc Việt, Dãy núi đá vôi Vịnh Di Sản, cây hoa CC0) + **3 bầu trời HDRI 4K CC0** và mặt nước phản chiếu sóng biển theo thời gian thực:

| Phân khu | Nội dung tương tác | Liên kết thực tế trên XONE |
| :--- | :--- | :--- |
| **1. Trung tâm XONE Hub** | Lõi sóng âm phản ứng nhạc, các cột mốc phát triển thực tế & tuyên bố minh bạch AI | [xone.vn](https://xone.vn) |
| **2. Không gian B2B (11 ngành)** | Chọn 11 ngành hàng (Cafe, Nhà hàng, Spa, Gym, Bảo tàng…), đổi ánh sáng 4 khung giờ `07:00 → 20:00`, thử độ ồn nền, dự toán phí & xuất **Kế hoạch Âm thanh PNG** | [/giai-phap](https://xone.vn/giai-phap) |
| **3. Phòng thu & 8 công cụ AI** | Trộn **4 Stems (`Vocals / Drums / Bass / Other`)** bằng Web Audio tổng hợp, công tắc **Master BS.1770-5 A/B** & danh mục 8 công cụ xử lý tệp trực tiếp trên trình duyệt | [/audio-studio](https://xone.vn/audio-studio) · [/ai/cong-cu](https://xone.vn/ai/cong-cu) |
| **4. Sáng tạo AI & Sàn Nhạc** | Mô phỏng chấm điểm **AI Critic 11 tiêu chí**, Karaoke 9:16, Video Studio, Songwriters 2026 & bảng 4 gói giấy phép **KHÔNG độc quyền** minh bạch | [/tao-nhac](https://xone.vn/tao-nhac) · [/san-nhac](https://xone.vn/san-nhac) |
| **5. Bến Trống Đồng 3D & 6 Game** | Tiểu cảnh Trống đồng Đông Sơn, nhà sàn Lạc Việt, chim Lạc & danh mục 6 tựa game thư giãn thuộc Phòng Giải Trí | [/giai-tri/ben-trong-dong](https://xone.vn/giai-tri/ben-trong-dong) |

### Tiện ích & Tùy chỉnh nổi bật đi kèm
- **Xưởng Tùy Chỉnh Không Gian 3D (4 tab + 4 Chủ đề 1 chạm):** Chuyển trực tiếp **5 bầu trời** (3 HDRI 4K CC0 + Đêm Cực Quang + Lễ Hội Đèn Trời), **4 thời tiết** (Quang đãng, Mưa nhẹ kèm âm thanh mưa, Hoa rơi, Đom đóm), **tốc độ/biên độ/preset sóng biển & sức/hướng gió** làm cây hoa lung lay, **4 không gian**, **đổi vật thể & linh vật sống động**, **pháo hoa 3D**, **chế độ Tự chuyển ngày–đêm** và **chụp ảnh 3D HD (PNG)**.
- **Auto-Tour 60 giây & Chế độ Quay Video:** Tự động lướt camera qua 5 phân khu kèm phụ đề tiếng Việt, hỗ trợ khung hướng dẫn `16:9` / `9:16` để quay clip giới thiệu.
- **Trắc nghiệm 30 giây "Định Danh Âm Thanh XONE":** Gợi ý 2 điểm chạm phù hợp nhất trên `xone.vn` và xuất **Thẻ Chia Sẻ PNG** khổ `1:1` / `9:16` bằng Canvas 2D.
- **Quản trị hiệu năng linh hoạt:** Hỗ trợ 3 chế độ `Tự động`, `Cao` và `Tiết kiệm pin (30fps)` cho điện thoại, kèm dự phòng mượt mà nếu thiết bị tắt WebGL.

---

## Điểm nhấn kỹ thuật (cho cộng đồng lập trình & fork miễn phí)

- **Kiến trúc 3 lớp tách biệt + Adapter (`src/xone-world/`):**
  - `core/`: Dữ liệu, kịch bản tour, logic quiz, làm sạch URL (`safeUrl.ts`), trình vẽ PNG Canvas 2D.
  - `three/`: Toàn bộ Three.js (`DioramaEngine.ts`, `proceduralProps.ts`, `loadSafeGlb.ts`) cô lập hoàn toàn khỏi React UI, kèm `dispose()` dọn GPU sạch sẽ.
  - `adapters/`: `DemoSandboxAdapter.ts` tổng hợp 4 kênh âm thanh Web Audio thuần (không cần file MP3 ngoài, không lỗi CORS) và `XoneWebAdapter.ts` mẫu để đấu nối trình phát thật.
  - `ui/`: HUD responsive hỗ trợ `ErrorBoundary`, không che khuất đảo 3D, nút chạm tối thiểu `44px` trên mobile.
- **An toàn & Không thu thập dữ liệu cá nhân (Zero-PII):** Không yêu cầu đăng nhập, không cần biến môi trường hay API key, không gửi dữ liệu người dùng ra ngoài.

---

## Chạy cục bộ (2 lệnh)

Yêu cầu: **Node.js >= 20** và **npm**.

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

### Kiểm tra kiểu & đóng gói bản sản phẩm

```bash
npm run lint
npm run build
npm run preview
```

---

## Minh bạch pháp lý & Đồng hành cùng XONE

- **Minh bạch AI:** Âm nhạc được sản xuất với sự hỗ trợ của AI — con người lên ý tưởng, định hướng, biên tập và chịu trách nhiệm cuối cùng — thuộc sở hữu và phân phối bởi **XONE Media**.
- **Phạm vi giấy phép:** Mọi giấy phép nhạc thương mại B2B và giao dịch trên Sàn Nhạc XONE đều là giấy phép sử dụng **KHÔNG độc quyền**, rõ phạm vi khai thác.
- **Hệ sinh thái dịch vụ chính thức trên [xone.vn](https://xone.vn):**
  - [Giải pháp nhạc nền B2B (11 ngành hàng)](https://xone.vn/giai-phap) · [Tính phí bản quyền](https://xone.vn/tinh-phi-ban-quyen)
  - [Audio Studio & 8 công cụ AI cục bộ](https://xone.vn/audio-studio) · [Tạo nhạc AI](https://xone.vn/tao-nhac)
  - [Sàn Nhạc XONE (giấy phép không độc quyền)](https://xone.vn/san-nhac) · [Bến Trống Đồng 3D](https://xone.vn/giai-tri/ben-trong-dong)
  - [Về XONE Media](https://xone.vn/ve-xone) · [Khám phá 3D trên xone.vn](https://xone.vn/kham-pha-3d)
- **Từ khóa tìm kiếm:** `XONE Media`, `XONE World 3D`, `nhạc nền B2B`, `nhạc bản quyền không độc quyền`, `sàn nhạc Việt Nam`, `Web Audio 4-stem mixer`, `Three.js interactive island`, `Bến Trống Đồng 3D`.
- **Góp ý / Cộng tác:** Nếu bạn có ý tưởng hay về 3D, âm thanh Web Audio hoặc muốn trải nghiệm hệ thống đầy đủ, rất mong nhận được góp ý qua GitHub Issues hoặc [xone.vn/lien-he](https://xone.vn/lien-he).
