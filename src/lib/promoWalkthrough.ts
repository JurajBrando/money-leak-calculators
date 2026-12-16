import type { PromoStory } from './promoTemplates';
const WIDTH = 720;
const HEIGHT = 1280;
const DURATION = 15_000;
const BG = '#0a1917';
const PANEL = '#132a26';
const PANEL_2 = '#18352f';
const WHITE = '#f7faf7';
const MUTED = '#abc2bb';
const LIME = '#bef58b';
const TEAL = '#3dbe9e';
const LINE = '#365048';

function rounded(
  ctx: CanvasRenderingContext2D,
  box: [number, number, number, number],
  radius: number,
  fill: string,
  outline?: string,
  width = 1,
) {
  const [x, y, w, h] = box;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines = 4) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > width) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else line = candidate;
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.join(' ').length < text.trim().length && lines.length) {
    let tail = lines[lines.length - 1];
    while (tail && ctx.measureText(`${tail}…`).width > width) tail = tail.slice(0, -1).trimEnd();
    lines[lines.length - 1] = `${tail}…`;
  }
  return lines;
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  fill: string,
  maxWidth: number,
  maxLines: number,
  gap = 6,
  bold = true,
  align: CanvasTextAlign = 'left',
) {
  ctx.font = `${bold ? 700 : 400} ${fontSize}px Arial, sans-serif`;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  const lines = wrap(ctx, text, maxWidth, maxLines);
  const lineHeight = fontSize + gap;
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight, maxWidth));
  return y + lines.length * lineHeight;
}

function drawHeader(ctx: CanvasRenderingContext2D, storyLabel: string, scene: number, progress: number) {
  ctx.fillStyle = LIME;
  ctx.font = '700 22px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('EFFICIENT ADS', 54, 76);
  ctx.fillStyle = MUTED;
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillText(storyLabel, 54, 106);
  rounded(ctx, [514, 56, 151, 44], 22, PANEL_2, LINE);
  ctx.fillStyle = WHITE;
  ctx.font = '700 16px Arial, sans-serif';
  ctx.fillText(`${scene + 1} / 3`, 536, 84);
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(54, 132);
  ctx.lineTo(666, 132);
  ctx.stroke();
  rounded(ctx, [54, 1222, 612, 10], 5, '#253d37');
  rounded(ctx, [54, 1222, Math.max(8, 612 * Math.min(progress, 1)), 10], 5, TEAL);
}

export function paintWalkthrough(
  ctx: CanvasRenderingContext2D,
  story: PromoStory,
  ms: number,
  outputDuration = DURATION,
) {
  ctx.save();
  ctx.scale(ctx.canvas.width / WIDTH, ctx.canvas.height / HEIGHT);
  // Give the free tool the largest readable window, while reserving the final
  // third of a 10-second cut for its destination and one direct CTA.
  const sceneStarts =
    outputDuration === 10000 ? [0, 1800, 6200] : outputDuration === 5000 ? [0, 1000, 3000] : [0, 5000, 10000];
  const scene = ms < sceneStarts[1] ? 0 : ms < sceneStarts[2] ? 1 : 2;
  const local = (ms - sceneStarts[scene]) / 1000;
  const ease = 1 - Math.exp(-local * 5);
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glow = ctx.createRadialGradient(610, 285, 10, 610, 285, 730);
  glow.addColorStop(0, 'rgba(24, 67, 57, .45)');
  glow.addColorStop(1, 'rgba(10, 25, 23, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawHeader(ctx, story.label, scene, ms / outputDuration);

  if (scene === 0) {
    const hook = safeHook(story.hook);
    ctx.font = '700 58px Arial, sans-serif';
    const hookLines = wrap(ctx, hook, 610, 3);
    const fontSize = hookLines.length > 2 ? 49 : 58;
    const top = 300 + Math.round(22 * (1 - ease));
    const bottom = drawLines(ctx, hook, 60, top + fontSize, fontSize, WHITE, 610, 3, 3, true);
    const subTop = Math.max(top + 158, bottom + 42);
    const subBottom = drawLines(ctx, story.hookSub, 60, subTop + 24, 24, MUTED, 580, 2, 7, false);

    const cardY = Math.max(660, subBottom + 110);
    rounded(ctx, [54, cardY, 612, 150], 20, PANEL, LINE, 2);
    ctx.beginPath();
    ctx.arc(94, cardY + 64, 12, 0, Math.PI * 2);
    ctx.fillStyle = LIME;
    ctx.fill();
    ctx.fillStyle = LIME;
    ctx.font = '700 18px Arial, sans-serif';
    ctx.fillText(story.cardTitle, 124, cardY + 57, 510);
    drawLines(ctx, story.cardSub, 124, cardY + 92, 18, WHITE, 510, 2, 4, false);
  } else if (scene === 1) {
    ctx.fillStyle = WHITE;
    ctx.font = '700 28px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(story.toolTitle, 54, 228, 612);

    rounded(ctx, [54, 260, 612, 184], 20, PANEL, LINE, 2);
    ctx.fillStyle = MUTED;
    ctx.font = '700 14px Arial, sans-serif';
    ctx.fillText(story.searchLabel, 82, 300, 555);
    rounded(ctx, [80, 321, 560, 75], 12, '#0a1b18', '#4a7163', 2);
    drawLines(ctx, story.searchValue, 105, 369, 23, LIME, 510, 2, 2, true);

    const action1Bottom = drawLines(
      ctx,
      story.actionOne,
      60,
      580 + Math.round(14 * (1 - ease)),
      34,
      WHITE,
      610,
      2,
      4,
      true,
    );
    const action2Bottom = drawLines(ctx, story.actionTwo, 60, action1Bottom + 3, 34, WHITE, 610, 2, 4, true);
    drawLines(ctx, story.detail, 60, action2Bottom + 33, 20, MUTED, 600, 2, 7, false);
    rounded(ctx, [54, 870, 612, 98], 16, PANEL_2);
    ctx.fillStyle = LIME;
    ctx.font = '700 20px Arial, sans-serif';
    ctx.fillText(story.journey, 82, 928, 565);
  } else {
    rounded(ctx, [54, 250, 612, 650], 28, PANEL, LINE, 2);
    rounded(ctx, [76, 272, 568, 20], 10, TEAL);
    ctx.fillStyle = MUTED;
    ctx.font = '700 15px Arial, sans-serif';
    ctx.fillText(story.resultLabel, 80, 342, 560);
    drawLines(ctx, story.result, 80, 410 + Math.round(18 * (1 - ease)), 34, WHITE, 556, 4, 5, true);
    drawLines(ctx, story.ctaTitle, 80, 580, 26, LIME, 556, 2, 5, true);
    drawLines(ctx, story.ctaSub, 80, 655, 20, LIME, 560, 2, 6, true);
    rounded(ctx, [86, 720, 548, 88], 15, '#0a1c18', '#4a7163', 2);
    ctx.fillStyle = WHITE;
    ctx.font = '700 28px Arial, sans-serif';
    ctx.fillText('efficientads.eu', 112, 757);
    ctx.fillStyle = MUTED;
    ctx.font = '400 15px Arial, sans-serif';
    ctx.fillText(story.path.replace(/^#/, '/#'), 112, 788, 490);
  }

  ctx.fillStyle = MUTED;
  ctx.font = '700 17px Arial, sans-serif';
  ctx.textAlign = 'left';
  const footer =
    story.label === 'LEAD STUDIO LITE'
      ? 'FREE DESKTOP DOWNLOAD'
      : story.kind !== 'resource'
        ? 'FREE TO USE  ·  DOWNLOAD THE RESULTS'
        : /may require login/i.test(story.ctaSub)
          ? 'FREE RESOURCE  ·  EXPLORE THE SOURCE'
          : 'FREE RESOURCE  ·  DOWNLOAD THE DATA';
  ctx.fillText(footer, 54, 1148, 612);
  ctx.fillStyle = LIME;
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillText('efficientads.eu', 54, 1186);
  ctx.restore();
}

function safeHook(value: string) {
  return value
    .replace(/[\w.+-]+@[\w.-]+\.[A-Z]{2,}/gi, 'contact details')
    .replace(/https?:\/\/\S+/gi, 'source link')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 150);
}
