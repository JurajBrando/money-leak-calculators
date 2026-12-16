import { paintWalkthrough } from './promoWalkthrough';
import type { Story } from './promoStory';
export const duration = 15000;
const clamp = (n: number) => Math.max(0, Math.min(n, 1));
const ease = (n: number) => 1 - (1 - clamp(n)) ** 3;
const tau = Math.PI * 2;
type C = CanvasRenderingContext2D;
const sceneTimeline = (outputDuration: number) =>
  outputDuration === 10000
    ? [0, 2000, 5500, 7000, 10000]
    : outputDuration === 5000
      ? [0, 1000, 2500, 3800, 5000]
      : [0, 3250, 7600, 11850, 15000];
// Always measure in the export coordinate system, including the smaller preview.
export function paint(c: C, s: Story, ms: number, outputDuration = duration) {
  if(s.walkthrough){
    const [hook,actionOne,actionTwo,result,ctaTitle] = s.lines;
    return paintWalkthrough(c,{...s.walkthrough,hook,actionOne,actionTwo,result,ctaTitle},ms,outputDuration);
  }
  const t = ms / 1000,
    sceneStarts = sceneTimeline(outputDuration).slice(0, 4).map((value) => value / 1000),
    i = t < sceneStarts[1] ? 0 : t < sceneStarts[2] ? 1 : t < sceneStarts[3] ? 2 : 3;
  const age = t - sceneStarts[i],
    enter = ease(age / 0.48);
  const ink = '#10241f',
    paper = '#fff9ea',
    lime = '#ceff52',
    orange = '#ff6538',
    blue = '#3539cf';
  const { cut, subject } = s;
  const accent =
    subject === 'map' ? lime : subject === 'bill' ? '#ffcd49' : subject === 'scan' ? '#71efdc' : '#c3b4ff';
  const dark = cut === 0 || (cut === 1 && i % 2 === 0);
  const bg = cut === 0 ? '#092f29' : cut === 1 ? (dark ? blue : '#ffcc43') : '#f6efd9';
  const fg = dark ? paper : ink;
  function box(x: number, y: number, w: number, h: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function dot(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function line(x: number, y: number, X: number, Y: number, color: string, w = 3) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function text(
    str: string,
    x: number,
    y: number,
    size: number,
    color: string,
    w = 610,
    center = false,
    weight = 800,
  ) {
    c.font = weight + ' ' + size + 'px Arial, sans-serif';
    c.textAlign = center ? 'center' : 'left';
    c.textBaseline = 'middle';
    c.fillStyle = color;
    c.fillText(str, x, y, w);
  }
  function block(
    str: string,
    y: number,
    max: number,
    height: number,
    color: string,
    center = false,
    width = 580,
  ) {
    let size = max,
      rows: string[] = [];
    for (; size >= 25; size -= 2) {
      c.font = '900 ' + size + 'px Arial, sans-serif';
      rows = [];
      for (const word of str.trim().split(/\s+/)) {
        const last = rows.length - 1;
        if (last >= 0 && c.measureText(rows[last] + ' ' + word).width <= width) rows[last] += ' ' + word;
        else rows.push(word);
      }
      if (rows.length * size * 1.07 <= height) break;
    }
    const step = Math.min(size * 1.07, height / Math.max(1, rows.length));
    rows.forEach((v, j) =>
      text(v, center ? 350 : 60, y + (j - (rows.length - 1) / 2) * step, size, color, width, center, 900),
    );
  }
  c.save();
  c.scale(c.canvas.width / 720, c.canvas.height / 1280);
  box(0, 0, 720, 1280, 0, bg);
  if (cut === 2) {
    for (let j = 0; j < 36; j++) line(0, j * 40, 720, j * 40, '#dbddcf', 1);
    line(40, 0, 40, 1280, '#efaa90', 2);
  } else if (cut === 0) {
    for (let j = 0; j < 22; j++)
      for (let k = 0; k < 37; k++) dot(34 * j, 34 * k + ((t * 9) % 34), 1.3, '#ffffff22');
  }
  text('Efficient Ads', 60, 106, 29, fg);
  text(s.labels[i], 488, 106, 19, dark ? accent : ink, 166);
  line(60, 144, 650, 144, dark ? '#ffffff55' : '#10241f66', 2);
  text(s.title, 60, 187, 26, fg, 580, false, 600);
  function art() {
    c.save();
    const scale = 0.93 + 0.07 * enter + 0.023 * Math.sin(t * 2);
    c.translate(350, 716 + (1 - enter) * 44);
    c.scale(scale, scale);
    if (cut === 2) c.rotate(-0.07 + 0.024 * Math.sin(t * 2));
    if (i === 2) {
      const amount = s.lines[i].match(/[-+−]?[$€£]?[\d][\d,.]*(?:%|x)?/)?.[0].replace(/[,.]$/, '');
      for (let j = 0; j < 28; j++) {
        const angle = (j * tau) / 28 + age * 0.12;
        const reach = 150 + 28 * ease(age / 0.95) + 20 * Math.sin(age * 3 + j);
        c.save();
        c.rotate(angle);
        box(reach, 0, 20, 7, 3, j % 2 ? orange : accent);
        c.restore();
      }
      c.rotate(-0.05 + 0.025 * Math.sin(t * 2));
      box(-261, -124, 522, 248, 20, ink);
      box(-269, -135, 522, 248, 20, cut === 2 ? paper : accent);
      text(amount || '✓', -8, -32, 122, ink, 452, true);
      text(
        subject === 'bill' ? 'MODELLED ESTIMATE' : subject === 'map' ? 'SEARCH SUMMARY' : 'REPORT SUMMARY',
        -8,
        64,
        23,
        ink,
        432,
        true,
      );
    } else if (i === 1 && cut === 0) {
      const fields = {
        map: ['Search area', 'Business category', 'Matching locations'],
        scan: ['Collect evidence', 'Check signals', 'Review findings'],
        bill: ['Enter your figures', 'Set assumptions', 'Calculate impact'],
        files: ['Select records', 'Review details', 'Save your file'],
      }[subject];
      fields.forEach((v, j) => {
        const p = ease((age - j * 0.65) / 0.55);
        const y = -158 + j * 110;
        box(-262, y, 524, 92, 16, '#194d40');
        box(-262, y, 524 * p, 92, 16, paper);
        if (p > 0.7) {
          dot(-210, y + 46, 27, ink);
          text(String(j + 1), -210, y + 47, 27, accent, 48, true);
          text(v, -161, y + 46, 29, ink, 388);
        }
      });
      const y = -102 + 110 * Math.min(2, age / 0.65);
      c.translate(190 + 36 * Math.sin(age * 3), y);
      c.fillStyle = orange;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(22, 67);
      c.lineTo(35, 37);
      c.lineTo(68, 28);
      c.fill();
    } else if (subject === 'map') {
      box(-286, -182, 572, 364, 28, '#156155');
      c.save();
      c.beginPath();
      c.roundRect(-286, -182, 572, 364, 28);
      c.clip();
      c.rotate(-0.26);
      c.translate((-t * 7) % 96, 0);
      for (let j = -5; j < 6; j++)
        for (let k = -4; k < 5; k++) box(j * 96, k * 72, 88, 64, 6, (j + k) % 3 ? '#287766' : '#3e8973');
      line(-350, -225, 375, 208, '#86dacc', 24);
      line(-400, 50, 400, -130, '#f8f2cd', 8);
      c.restore();
      const pins = [
        [-199, 86],
        [-126, -27],
        [10, 56],
        [84, -72],
        [208, 38],
      ];
      pins.forEach(([x, y], j) => {
        const a = ease((t - 0.28 * j) / 0.55);
        if (!a) return;
        if (j) {
          const [u, v] = pins[j - 1];
          line(u, v, u + (x - u) * a, v + (y - v) * a, lime, 4);
        }
        c.save();
        c.translate(x, y);
        c.scale(a, a);
        dot(0, 0, 17 + 12 * Math.sin(t * 3 + j), '#ceff5244');
        c.rotate(-Math.PI / 4);
        box(0, -36, 36, 36, 0, lime);
        dot(18, -18, 24, lime);
        dot(18, -18, 9, ink);
        c.restore();
      });
    } else if (subject === 'bill') {
      box(-250, 90, 500, 78, 25, '#427264');
      box(-220, 110, 440, 22, 10, ink);
      c.save();
      c.beginPath();
      c.rect(-230, -210, 460, 330);
      c.clip();
      c.translate(0, 120 * (1 - ease(t / 1.1)) + 6 * Math.sin(t * 3));
      box(-193, -162, 386, 340, 0, paper);
      for (let j = -9; j <= 9; j++) dot(j * 20, -162, 6, paper);
      text('ESTIMATE', -160, -116, 28, ink);
      for (let j = 0; j < 4; j++) {
        box(-160, -68 + 38 * j, 115 + (j % 2) * 34, 12, 4, '#a9b5aa');
        box(50, -68 + 38 * j, (72 + j * 12) * ease((age + 0.15 - j * 0.05) / 0.6), 13, 3, ink);
      }
      line(-160, 80, 160, 80, ink);
      c.restore();
      for (let j = 0; j < 3; j++) {
        const y = 56 - j * 23 - 13 * Math.sin(t * 3 + j);
        dot(190, y, 51, orange);
        dot(190, y - 6, 50, '#ffcd49');
        text('%', 190, y - 4, 46, ink, 90, true);
      }
    } else if (subject === 'scan') {
      box(-262, -163, 524, 326, 23, paper);
      box(-262, -163, 524, 54, 23, '#adcac2');
      for (let j = 0; j < 3; j++) dot(-228 + 26 * j, -136, 7, ink);
      for (let j = 0; j < 4; j++) {
        box(-218, -76 + j * 54, 25, 25, 6, j === 2 ? orange : '#16886d');
        box(-172, -70 + j * 54, 166 + 50 * (j % 3), 13, 5, '#b2c5bd');
      }
      const x = 90 + 99 * Math.sin(t * 1.9),
        y = 15 + 55 * Math.cos(t * 2);
      line(x, y, x + 129, y + 129, ink, 34);
      line(x + 73, y + 73, x + 129, y + 129, orange, 27);
      dot(x, y, 91, ink);
      dot(x, y, 79, '#94fce3');
      text('?', x, y + 5, 110, ink, 140, true);
    } else {
      for (let j = 0; j < 4; j++) {
        c.save();
        c.translate(0, 25 - 14 * j - 40 * ease((age - j * 0.07) / 0.65));
        c.rotate((j - 2) * (0.16 + 0.05 * Math.sin(t * 2)));
        box(-163, -113, 326, 295, 14, j === 3 ? paper : ['#9394ee', '#c3b4ff', '#edab5c'][j]);
        for (let k = 0; k < 5; k++) {
          box(-125, -75 + k * 43, 18, 18, 5, blue);
          box(-86, -73 + k * 43, 194 - 32 * (k % 3), 13, 4, '#acb8b2');
        }
        c.restore();
      }
      box(-234, 28, 205, 120, 23, '#ffad32');
      box(-234, 63, 468, 133, 20, '#ffcd49');
      text('EA   /   ' + s.labels[i], 0, 129, 27, ink, 400, true);
    }
    c.restore();
  }
  if (i === 3) {
    c.save();
    c.translate(350, 372);
    c.rotate(-0.15 + Math.sin(t * 2) * 0.08);
    dot(0, 0, 104, dark ? accent : orange);
    const y = 10 * Math.sin(t * 6);
    line(0, -46 + y, 0, 38 + y, ink, 14);
    line(-36, 4 + y, 0, 41 + y, ink, 14);
    line(36, 4 + y, 0, 41 + y, ink, 14);
    c.restore();
    block(s.lines[i], 654 + 35 * (1 - enter), 81, 265, fg, true);
    box(88, 856, 524, 105, 53, dark ? accent : ink);
    text('efficientads.eu', 350, 910, 52, dark ? ink : paper, 465, true);
  } else if (cut === 1) {
    c.save();
    c.translate(350, 419);
    c.rotate(t * 0.32);
    for (let n = 0; n < 24; n++) {
      c.rotate(tau / 24);
      box(114, 0, 57 + 24 * Math.sin(t * 3 + n), 13, 6, dark ? lime : orange);
    }
    c.restore();
    text(
      i === 0 ? s.lines[0].match(/[-+−]?[$€£]?[\d][\d,.]*%?/)?.[0] || '!' : i === 1 ? '?' : '→',
      350,
      425,
      85,
      fg,
      198,
      true,
    );
    c.save();
    c.translate(0, (1 - enter) * 100);
    block(s.lines[i], 820, 99, 363, fg, true);
    c.restore();
  } else {
    c.save();
    c.translate(-75 * (1 - enter), 0);
    block(s.lines[i], 366, cut === 2 ? 64 : 74, 267, fg);
    c.restore();
    art();
    if (cut === 2) {
      c.save();
      c.translate(506, 857);
      c.rotate(-0.15);
      box(-124, -32, 248, 64, 5, orange);
      text('NOTE   /   0' + (i + 1), 0, 1, 25, ink, 210, true);
      c.restore();
    }
    const sub =
      i === 2
        ? s.caption
        : subject === 'map'
          ? 'Location   /   Category   /   Business'
          : subject === 'bill'
            ? 'Estimate based on your inputs'
            : subject === 'scan'
              ? 'Review the evidence'
              : 'Efficient Ads   /   Free tools';
    if (sub !== s.lines[i]) block(sub, 987, 32, 115, dark ? accent : ink, true);
  }
  for (let j = 0; j < 4; j++) {
    box(60 + j * 149, 1088, 137, 6, 3, dark ? '#ffffff44' : '#10241f33');
    const times = sceneTimeline(outputDuration).map((value) => value / 1000);
    box(
      60 + j * 149,
      1088,
      137 * clamp((t - times[j]) / (times[j + 1] - times[j])),
      6,
      3,
      dark ? accent : ink,
    );
  }
  if (i && age < 0.22) box(0, 0, 720 * (1 - ease(age / 0.22)), 1280, 0, cut === 2 ? orange : accent);
  c.restore();
}
