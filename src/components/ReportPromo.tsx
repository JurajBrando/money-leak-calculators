import { useEffect, useState } from 'react';

const duration = 15_000;

function buildMarketingScenes(title: string, finding: string): string[] {
  const cleanTitle = title.replace(/^Efficient Ads[:\s]*/i, '').trim();
  let scene1 = cleanTitle;

  const titlePrefixes = ['Your', 'The', 'This', 'Key', 'Critical', 'Essential'];
  const hasPrefix = titlePrefixes.some(p => cleanTitle.toLowerCase().startsWith(p.toLowerCase()));
  if (!hasPrefix && !cleanTitle.match(/^[A-Z][a-z]+\s+(Calculator|Report|Analysis|Tool|Insight|Guide|Audit|Check|Score)/i)) {
    scene1 = 'Your ' + cleanTitle;
  }
  if (scene1.length > 115) {
    scene1 = scene1.slice(0, 115);
  }

  let scene2 = finding.trim();
  const actionVerbs = ['discovered', 'revealed', 'uncovered', 'found', 'shows', 'indicates', 'highlights', 'demonstrates', 'confirms', 'identifies'];
  const hasActionVerb = actionVerbs.some(word => scene2.toLowerCase().startsWith(word.toLowerCase()));
  if (!hasActionVerb) {
    if (scene2.match(/^\d+/)) {
      scene2 = 'Analysis shows ' + scene2;
    } else if (scene2.toLowerCase().startsWith('top ')) {
      scene2 = 'We found ' + scene2.charAt(0).toLowerCase() + scene2.slice(1);
    } else if (scene2.toLowerCase().startsWith('no ')) {
      scene2 = 'Our analysis ' + scene2.charAt(0).toLowerCase() + scene2.slice(1);
    } else {
      scene2 = 'Key insight: ' + scene2;
    }
  }
  if (scene2.length > 175) {
    scene2 = scene2.slice(0, 175);
  }

  const scene3 = 'Unlock the full report at efficientads.eu';

  return [scene1, scene2, scene3];
}

function paint(ctx: CanvasRenderingContext2D, scenes: string[], ms: number) {
  const index = Math.min(2, Math.floor(ms / 5000));
  const bg = ctx.createLinearGradient(0, 0, 720, 1280);
  bg.addColorStop(0, '#102f2a');
  bg.addColorStop(1, '#071715');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 720, 1280);
  ctx.fillStyle = '#b3f292';
  ctx.font = 'bold 28px Arial';
  ctx.fillText('EFFICIENT ADS', 56, 125);
  ctx.fillRect(56, 1110, 608 * Math.min(ms / duration, 1), 8);
  ctx.font = '26px Arial';
  ctx.fillText('efficientads.eu', 56, 1170);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 62px Arial';
  const lines: string[] = [];
  for (const word of scenes[index].trim().split(/\s+/)) {
    const current = lines[lines.length - 1];
    if (current && ctx.measureText(current + ' ' + word).width < 608) lines[lines.length - 1] += ' ' + word;
    else lines.push(word);
  }
  const spacing = Math.min(76, 550 / lines.length);
  const offset = Math.max(0, 1 - (ms % 5000) / 300);
  lines.forEach((line, i) => ctx.fillText(line, 56, 640 + (i - (lines.length - 1) / 2) * spacing + offset * 16, 608));
}

async function render(scenes: string[], signal: AbortSignal) {
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) {
    throw new Error('Try a current desktop browser to export video.');
  }
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('The browser could not initialize the video canvas.');
  paint(ctx, scenes, 0);
  const stream = canvas.captureStream(30);
  try {
    const mimeType = ['video/mp4', 'video/webm;codecs=vp8', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
    return await new Promise<Blob>((resolve, reject) => {
      const chunks: Blob[] = [];
      const start = performance.now();
      let frame = 0;
      let timer = 0;
      const clean = () => {
        window.clearInterval(frame);
        window.clearTimeout(timer);
        signal.removeEventListener('abort', abort);
      };
      const abort = () => {
        clean();
        reject(signal.reason);
        if (recorder.state !== 'inactive') recorder.stop();
      };
      recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
      recorder.onerror = () => { clean(); reject(new Error('Video encoding failed.')); };
      recorder.onstop = () => {
        clean();
        if (chunks.length && frames >= 30) resolve(new Blob(chunks, { type: recorder.mimeType }));
        else reject(new Error('Video rendering was interrupted. Keep the report tab visible and reopen the report.'));
      };
      let frames = 0;
      const draw = () => {
        frames += 1;
        paint(ctx, scenes, performance.now() - start);

      };
      recorder.start();
      signal.addEventListener('abort', abort, { once: true });
      frame = window.setInterval(draw, 1000 / 30);
      timer = window.setTimeout(() => recorder.stop(), duration);
    });
  } finally {
    stream.getTracks().forEach(track => track.stop());
  }
}


export default function ReportPromo({ title, finding }: { title: string; finding: string }) {
  const [video, setVideo] = useState<{ url: string; name: string }>();
  const [error, setError] = useState('');
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'report';
  useEffect(() => {
    const controller = new AbortController();
    let url = '';
    setVideo(undefined);
    setError('');
    const timer = window.setTimeout(() => {
      void render(buildMarketingScenes(title, finding), controller.signal)
        .then(blob => {
          if (controller.signal.aborted) return;
          url = URL.createObjectURL(blob);
          setVideo({ url, name: slug + '-promo.' + (blob.type.includes('mp4') ? 'mp4' : 'webm') });
        })
        .catch(problem => {
          if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : 'Video unavailable.');
        });
    }, 450);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [title, finding, slug]);

  if (error) return <span className='text-sm text-slate-600' role='status'>{error}</span>;
  if (!video) return <button type='button' className='ea-primary print:hidden' disabled>Preparing 15-second video…</button>;
  return <a className='ea-primary print:hidden' href={video.url} download={video.name}>Download 15-second video</a>;
}
