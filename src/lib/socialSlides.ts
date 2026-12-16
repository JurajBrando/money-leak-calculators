import { story, type Brief } from './promoStory';

export function makeSlides(brief: Brief) {
  const script = story(brief, 3).walkthrough!;
  return [
    { label: script.label, headline: script.hook, body: script.hookSub },
    { label: script.searchLabel, headline: script.actionOne, body: script.searchValue },
    {
      label: script.toolTitle,
      headline: script.actionTwo,
      body:
        script.kind === 'calculator' && script.detail === script.hookSub
          ? 'Change one assumption at a time to see how much it affects the result.'
          : script.detail,
    },
    { label: script.resultLabel, headline: script.result, body: brief.title },
    { label: 'NEXT STEP', headline: script.ctaTitle, body: script.ctaSub, path: script.path },
  ];
}
export type Slide = ReturnType<typeof makeSlides>[number];
type Pen = CanvasRenderingContext2D;

// Wrap long domains and unbroken numbers too. Fit both text blocks independently.
function block(c: Pen, text: string, y: number, height: number, size: number, weight: number) {
  const width = 788;
  for (; size >= 24; size -= 2) {
    c.font = weight + ' ' + size + 'px Arial, sans-serif';
    const rows: string[] = [];
    let line = '';
    for (const word of text.trim().split(/\s+/)) {
      if (line && c.measureText(line + ' ' + word).width > width) {
        rows.push(line);
        line = '';
      }
      if (line) line += ' ';
      for (const char of word) {
        if (c.measureText(line + char).width > width) {
          rows.push(line);
          line = '';
        }
        line += char;
      }
    }
    rows.push(line);
    const step = size * 1.12;
    if (rows.length * step > height) continue;
    rows.forEach((row, i) => c.fillText(row, 100, y + size + i * step));
    return y + rows.length * step;
  }
  throw new Error('Shorten the slide text to fit.');
}

export function paintSlide(canvas: HTMLCanvasElement, slide: Slide, index: number) {
  const c = canvas.getContext('2d');
  if (!c) throw new Error('Canvas is unavailable in this browser.');
  const dark = '#082f29',
    lime = '#c2fa7b',
    paper = '#faf9ef';
  const [bg, ink, accent] = [
    [dark, paper, lime],
    [paper, dark, '#11765c'],
    ['#105348', paper, lime],
    [lime, dark, '#135b48'],
    [dark, paper, lime],
  ][index];
  c.fillStyle = bg;
  c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = accent;
  for (let n = 0; n < 5; n++) {
    c.globalAlpha = n === index ? 1 : 0.24;
    c.fillRect(100 + n * 160, 205, 144, 10);
  }
  c.globalAlpha = 1;
  c.font = 'bold 34px Arial, sans-serif';
  c.fillText('EFFICIENT ADS', 100, 303);
  c.fillText('0' + (index + 1) + ' / 05', 750, 303);
  // A different geometric motif for each step, outside the reading area.
  c.save();
  c.beginPath();
  c.rect(0, 1300, 1080, 620);
  c.clip();
  c.translate(825, 1530);
  c.strokeStyle = accent;
  c.lineWidth = 13;
  for (let k = 0; k < 8; k++) {
    c.beginPath();
    c.globalAlpha = 1 - k * 0.095;
    if (index === 0) c.arc(100 + k * 25, 110, 220 + k * 47, 0, Math.PI * 2);
    if (index === 1) c.rect(-245 + k * 58, -120 + k * 27, 320, 320);
    if (index === 2) {
      c.moveTo(-225 + k * 65, -140);
      c.lineTo(-95 + k * 65, 0);
      c.lineTo(-225 + k * 65, 140);
    }
    if (index === 3) {
      c.moveTo(-280 + k * 63, 245);
      c.lineTo(-280 + k * 63, 85 - k * 50);
    }
    if (index === 4) {
      c.rotate(Math.PI / 8);
      c.ellipse(0, 0, 310, 90, 0, 0, 2 * Math.PI);
    }
    c.stroke();
  }
  c.restore();
  c.fillStyle = accent;
  c.font = 'bold 36px Arial, sans-serif';
  c.fillText(slide.label.toUpperCase(), 100, 470, 788);
  c.fillStyle = ink;
  const bottom = block(c, slide.headline, 515, 480, 108, 700);
  block(c, slide.body, bottom + 52, 232, 52, 400);
  c.fillStyle = bg;
  c.fillRect(80, 1340, 432, 172);
  c.fillStyle = accent;
  c.font = 'bold 43px Arial, sans-serif';
  c.fillText('efficientads.eu', 100, 1400);
  c.font = 'bold 32px Arial, sans-serif';
  const nextStep = slide.path
    ? slide.path.includes('tool-missed-lead-calculator')
      ? 'GET FREE CALCULATOR →'
      : 'OPEN FREE RESOURCE →'
    : 'NEXT   →';
  c.fillText(nextStep, 100, 1460, 399);
}

function png(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (data) => (data ? resolve(data) : reject(new Error('Could not create the image.'))),
      'image/png',
    ),
  );
}

export async function exportSlides(
  slides: Slide[],
  title: string,
  single?: number,
  progress: (percent: number, message: string) => void = () => {},
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 64) || 'slides';
  const filename = (n: number) => '0' + (n + 1) + '-' + slug + '.png';
  if (single !== undefined) {
    progress(15, 'Drawing slide…');
    paintSlide(canvas, slides[single], single);
    const blob = await png(canvas);
    progress(90, 'Preparing download…');
    return { blob, name: filename(single) };
  }
  progress(5, 'Preparing slideshow…');
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  for (const [index, slide] of slides.entries()) {
    paintSlide(canvas, slide, index);
    zip.file(filename(index), await png(canvas));
    progress(10 + Math.round(((index + 1) / slides.length) * 65), `Rendering slide ${index + 1} of ${slides.length}…`);
  }
  const blob = await zip.generateAsync(
    { type: 'blob' },
    (metadata) => progress(75 + Math.round(metadata.percent * 0.15), 'Packing ZIP…'),
  );
  progress(95, 'Preparing download…');
  return { blob, name: slug + '-slides.zip' };
}
