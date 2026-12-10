import type {
  B2bSoundPlanExportData,
  MusicPersonaResult,
  ShareCardAspect,
} from './types';
import { TIME_OF_DAY_SLOTS, XONE_BRAND, formatVnd } from './xoneCatalog';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6,
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      linesDrawn += 1;
      if (linesDrawn >= maxLines) {
        ctx.fillText(`${line.trim()}…`, x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line.trim(), x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }

  if (line) {
    ctx.fillText(line.trim(), x, currentY);
    currentY += lineHeight;
  }

  return currentY;
}

function drawDeterministicQr(
  ctx: CanvasRenderingContext2D,
  seedText: string,
  x: number,
  y: number,
  size: number,
): void {
  const cells = 21;
  const padding = 10;
  const inner = size - padding * 2;
  const cellSize = inner / cells;

  drawRoundedRect(ctx, x, y, size, size, 12);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const drawFinder = (gx: number, gy: number) => {
    ctx.fillStyle = '#070d16';
    ctx.fillRect(x + padding + gx * cellSize, y + padding + gy * cellSize, cellSize * 7, cellSize * 7);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(
      x + padding + (gx + 1) * cellSize,
      y + padding + (gy + 1) * cellSize,
      cellSize * 5,
      cellSize * 5,
    );
    ctx.fillStyle = '#070d16';
    ctx.fillRect(
      x + padding + (gx + 2) * cellSize,
      y + padding + (gy + 2) * cellSize,
      cellSize * 3,
      cellSize * 3,
    );
  };

  drawFinder(0, 0);
  drawFinder(cells - 7, 0);
  drawFinder(0, cells - 7);

  ctx.fillStyle = '#070d16';
  for (let row = 0; row < cells; row += 1) {
    for (let col = 0; col < cells; col += 1) {
      const inTopLeft = row < 8 && col < 8;
      const inTopRight = row < 8 && col >= cells - 8;
      const inBottomLeft = row >= cells - 8 && col < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      const bit = ((hash >>> ((row * 5 + col * 3) % 24)) ^ (row * 13 + col * 7)) & 1;
      if (bit === 1) {
        ctx.fillRect(
          x + padding + col * cellSize,
          y + padding + row * cellSize,
          Math.ceil(cellSize),
          Math.ceil(cellSize),
        );
      }
    }
  }
}

function drawXoneEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  accentHex: string,
): void {
  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius + i * 24, 0, Math.PI * 2);
    ctx.strokeStyle = i === 0 ? accentHex : 'rgba(16, 185, 129, 0.22)';
    ctx.lineWidth = i === 0 ? 3 : 1.5;
    ctx.stroke();
  }

  // Stylized sun-ray ticks referencing Dong Son + soundwave rings
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.32)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    const r1 = radius + 6;
    const r2 = radius + 18;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
    ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
    ctx.stroke();
  }

  // X emblem strokes
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  const d = radius * 0.44;
  ctx.beginPath();
  ctx.moveTo(cx - d, cy - d);
  ctx.lineTo(cx + d, cy + d);
  ctx.stroke();

  ctx.strokeStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(cx + d, cy - d);
  ctx.lineTo(cx - d, cy + d);
  ctx.stroke();
  ctx.restore();
}

export function renderPersonaShareCard(
  persona: MusicPersonaResult,
  aspect: ShareCardAspect,
  displayName?: string,
): HTMLCanvasElement {
  const width = 1080;
  const height = aspect === '1:1' ? 1080 : 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const isTall = aspect === '9:16';

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#070d16');
  bgGrad.addColorStop(0.55, '#0b1626');
  bgGrad.addColorStop(1, '#06111c');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient glow
  const radial = ctx.createRadialGradient(
    width * 0.78,
    height * 0.22,
    40,
    width * 0.78,
    height * 0.22,
    width * 0.72,
  );
  radial.addColorStop(0, `${persona.accentHex}38`);
  radial.addColorStop(0.5, 'rgba(16, 185, 129, 0.08)');
  radial.addColorStop(1, 'rgba(7, 13, 22, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
  ctx.lineWidth = 1;
  for (let gx = 90; gx < width; gx += 90) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 90; gy < height; gy += 90) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  // Outer hairline frame
  drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 32);
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.34)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header brand
  ctx.fillStyle = '#10b981';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('XONE WORLD 3D', 96, 126);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Hồ Sơ Bản Sắc Âm Nhạc · XONE Media', 96, 164);

  // Emblem
  drawXoneEmblem(
    ctx,
    isTall ? width / 2 : width - 210,
    isTall ? 390 : 215,
    isTall ? 110 : 72,
    persona.accentHex,
  );

  // Display name greeting if provided locally
  let cursorY = isTall ? 610 : 285;
  const trimmedName = displayName?.trim();
  if (trimmedName) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Bản sắc âm nhạc của ${trimmedName}`, 96, cursorY);
    cursorY += 54;
  }

  // Persona title
  ctx.fillStyle = '#f8fafc';
  ctx.font = isTall
    ? '700 62px "Plus Jakarta Sans", sans-serif'
    : '700 50px "Plus Jakarta Sans", sans-serif';
  cursorY = wrapText(ctx, persona.title, 96, cursorY, width - 192, isTall ? 76 : 62, 3);

  // Accent divider
  ctx.fillStyle = persona.accentHex;
  ctx.fillRect(96, cursorY + 8, 120, 5);
  cursorY += 48;

  // Tagline
  ctx.fillStyle = persona.accentHex;
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  cursorY = wrapText(ctx, persona.tagline, 96, cursorY, width - 192, 40, 2);
  cursorY += 16;

  // Description
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 26px "Plus Jakarta Sans", sans-serif';
  cursorY = wrapText(ctx, persona.description, 96, cursorY, width - 192, 40, 5);
  cursorY += 26;

  // Acoustic signature panel
  const panelHeight = isTall ? 210 : 148;
  drawRoundedRect(ctx, 96, cursorY, width - 192, panelHeight, 22);
  ctx.fillStyle = 'rgba(11, 19, 32, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('NHỊP ĐIỆU & DẤU ẤN ÂM SẮC', 132, cursorY + 46);

  ctx.fillStyle = '#facc15';
  ctx.font = '600 30px "JetBrains Mono", monospace';
  ctx.fillText(persona.bpmSignature, 132, cursorY + 94);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(persona.sonicTraits.join('  ·  '), 132, cursorY + (isTall ? 156 : 132));
  cursorY += panelHeight + 36;

  // Recommended XONE routes
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ĐIỂM DỪNG ĐỀ XUẤT TRÊN XONE.VN', 96, cursorY);
  cursorY += 36;

  persona.recommendedRoutes.forEach((item) => {
    const cardH = isTall ? 126 : 86;
    drawRoundedRect(ctx, 96, cursorY, width - 192, cardH, 16);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.label, 128, cursorY + (isTall ? 46 : 38));

    ctx.fillStyle = '#10b981';
    ctx.font = '500 21px "JetBrains Mono", monospace';
    ctx.fillText(`xone.vn${item.path}`, 128, cursorY + (isTall ? 84 : 68));

    if (isTall) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
      wrapText(ctx, item.reason, 128, cursorY + 114, width - 256, 26, 1);
    }

    cursorY += cardH + 18;
  });

  // Footer transparency & URL
  const footerY = height - 128;
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.22)';
  ctx.beginPath();
  ctx.moveTo(96, footerY - 26);
  ctx.lineTo(width - 96, footerY - 26);
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, XONE_BRAND.aiTransparencyStatement, 96, footerY + 8, width - 320, 26, 2);

  ctx.fillStyle = '#10b981';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('xone.vn', width - 96, footerY + 22);
  ctx.textAlign = 'left';

  return canvas;
}

export function renderB2bSoundPlanCanvas(data: B2bSoundPlanExportData): HTMLCanvasElement {
  const width = 1200;
  const height = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Obsidian background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#070d16');
  grad.addColorStop(0.6, '#0b1625');
  grad.addColorStop(1, '#070d16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle accent aura matching industry tint
  const aura = ctx.createRadialGradient(width * 0.85, 180, 40, width * 0.85, 180, 560);
  aura.addColorStop(0, `${data.segment.lightingTintHex}35`);
  aura.addColorStop(1, 'rgba(7, 13, 22, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  // Outer border
  drawRoundedRect(ctx, 44, 44, width - 88, height - 88, 28);
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.34)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header
  ctx.fillStyle = '#10b981';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('XONE MEDIA · BẢN KẾ HOẠCH ÂM THANH B2B', 92, 118);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 50px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, data.segment.name, 92, 186, width - 220, 62, 2);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `Lộ trình đề xuất: xone.vn${data.segment.route}  ·  Khung giờ mô phỏng: ${data.timeOfDay}`,
    92,
    244,
  );

  // Acoustic specifications box
  drawRoundedRect(ctx, 92, 286, width - 184, 280, 22);
  ctx.fillStyle = 'rgba(11, 19, 32, 0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.26)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const col1 = 132;
  const col2 = 640;

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DẢI NHỊP ĐỘ (BPM)', col1, 336);
  ctx.fillStyle = '#10b981';
  ctx.font = '600 34px "JetBrains Mono", monospace';
  ctx.fillText(data.segment.bpmRange, col1, 382);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MẬT ĐỘ ỒN MÔ PHỎNG', col2, 336);
  ctx.fillStyle = '#facc15';
  ctx.font = '600 34px "JetBrains Mono", monospace';
  ctx.fillText(`${Math.round(data.crowdNoisePercent)}% nền khách`, col2, 382);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('THỂ LOẠI CHỦ ĐẠO', col1, 444);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.segment.genres.join(' · '), col1, 480);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('NHẠC CỤ & SẮC THÁI KHÔNG GIAN', col2, 444);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, data.segment.instruments.join(', '), col2, 480, 440, 32, 2);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, `Định hướng cảm xúc: ${data.segment.moodDirection}`, col1, 534, width - 264, 30, 2);

  // 4 Time-of-day schedule strip
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('LỊCH CHUYỂN SẮC ĐÈN & NHỊP ÂM 4 KHUNG GIỜ', 92, 622);

  const slotW = (width - 184 - 48) / 4;
  TIME_OF_DAY_SLOTS.forEach((slotItem, idx) => {
    const sx = 92 + idx * (slotW + 16);
    const sy = 646;
    const isActive = slotItem.slot === data.timeOfDay;
    drawRoundedRect(ctx, sx, sy, slotW, 148, 16);
    ctx.fillStyle = isActive ? 'rgba(16, 185, 129, 0.16)' : 'rgba(15, 23, 42, 0.72)';
    ctx.fill();
    ctx.strokeStyle = isActive ? '#10b981' : 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = isActive ? 2 : 1;
    ctx.stroke();

    ctx.fillStyle = isActive ? '#10b981' : '#f8fafc';
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText(slotItem.slot, sx + 18, sy + 42);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(slotItem.label, sx + 18, sy + 72);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    wrapText(ctx, slotItem.atmosphere, sx + 18, sy + 98, slotW - 36, 20, 2);
  });

  // Cost summary card
  drawRoundedRect(ctx, 92, 836, width - 184, 240, 22);
  ctx.fillStyle = 'rgba(11, 19, 32, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ƯỚC TÍNH CHI PHÍ THAM KHẢO', 132, 884);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `Gói ${data.plan.name} (${data.plan.priceLabel}/điểm/tháng) · ${data.locations} điểm bán · Chu kỳ ${data.cycle.label}`,
    132,
    932,
  );

  ctx.fillStyle = '#10b981';
  ctx.font = '700 46px "JetBrains Mono", monospace';
  ctx.fillText(formatVnd(data.cycleTotalVnd), 132, 1004);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 21px "JetBrains Mono", monospace';
  const discountLabel =
    data.cycle.discountPercent > 0
      ? `Ưu đãi chu kỳ -${data.cycle.discountPercent}% (tiết kiệm ${formatVnd(data.savedVnd)}) · Bình quân ${formatVnd(data.monthlyTotalVnd)}/tháng`
      : `Chu kỳ 1 tháng (0% chiết khấu) · ${formatVnd(data.monthlyTotalVnd)}/tháng`;
  ctx.fillText(discountLabel, 132, 1046);

  // Sample non-exclusive QR verification block
  drawRoundedRect(ctx, 92, 1114, width - 184, 236, 22);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.3)';
  ctx.stroke();

  drawDeterministicQr(
    ctx,
    `XONE-B2B-SAMPLE|${data.segment.slug}|${data.plan.id}|${data.locations}`,
    126,
    1144,
    176,
  );

  ctx.fillStyle = '#facc15';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MẪU MÃ QR XÁC THỰC GIẤY PHÉP SỬ DỤNG KHÔNG ĐỘC QUYỀN', 332, 1184);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
  wrapText(
    ctx,
    'Đây là bản kế hoạch âm thanh mẫu minh họa từ XONE World 3D. Giấy phép thương mại chính thức được cấp theo điểm bán, thuộc loại KHÔNG độc quyền, thể hiện rõ chủ thể, thời hạn và phạm vi phát nhạc nền.',
    332,
    1224,
    740,
    31,
    3,
  );

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`MA-MAU: XONE-${data.segment.slug.toUpperCase()}-${data.locations}D-${data.cycle.months}M`, 332, 1322);

  // Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 17px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, XONE_BRAND.aiTransparencyStatement, 92, 1396, width - 320, 24, 2);

  ctx.fillStyle = '#10b981';
  ctx.font = '600 21px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('https://xone.vn', width - 92, 1412);
  ctx.textAlign = 'left';

  return canvas;
}

export function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename: string): void {
  const safeName = filename.endsWith('.png') ? filename : `${filename}.png`;
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function composeSnapshotWithWatermark(
  sourceCanvas: HTMLCanvasElement,
  skyLabel: string,
  spaceLabel: string,
): HTMLCanvasElement {
  const width = Math.max(1280, sourceCanvas.width);
  const height = Math.max(720, sourceCanvas.height);
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (!ctx) return out;

  ctx.drawImage(sourceCanvas, 0, 0, width, height);

  // Subtle bottom vignette strip for watermark legibility
  const grad = ctx.createLinearGradient(0, height - 130, 0, height);
  grad.addColorStop(0, 'rgba(7, 13, 22, 0)');
  grad.addColorStop(1, 'rgba(7, 13, 22, 0.72)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, height - 130, width, 130);

  // Discreet XONE World 3D corner badge (bottom-left)
  const pad = Math.round(width * 0.025);
  const boxH = 58;
  const boxW = 355;
  const bx = pad;
  const by = height - boxH - pad;

  drawRoundedRect(ctx, bx, by, boxW, boxH, 14);
  ctx.fillStyle = 'rgba(11, 19, 32, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Mini X emblem box
  drawRoundedRect(ctx, bx + 12, by + 11, 36, 36, 9);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
  ctx.stroke();

  ctx.fillStyle = '#34d399';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('X', bx + 23, by + 36);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('XONE World 3D · xone.vn', bx + 60, by + 28);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${skyLabel} · ${spaceLabel}`, bx + 60, by + 47);

  return out;
}

