import SlideStudio from './SlideStudio';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { story, cuts, type Cut, type Brief, type Story } from '../lib/promoStory';
import { paint } from '../lib/promoCanvas';
type VideoLength = 5000 | 10000 | 15000;
type SaveFileHandle = {
  createWritable(): Promise<{ write(data: Blob): Promise<void>; close(): Promise<void> }>;
};
type SavePickerWindow = Window & {
  showSaveFilePicker?: (options: {
    suggestedName: string;
    types: { description: string; accept: Record<string, string[]> }[];
  }) => Promise<SaveFileHandle>;
};

async function render(
  scenes: Story,
  lengthMs: VideoLength,
  signal: AbortSignal,
  progress: (n: number) => void,
) {
  if (
    !window.VideoEncoder &&
    (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream)
  ) {
    throw new Error('Try a current desktop browser to export video.');
  }
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('The browser could not initialize the video canvas.');
  const frames = Math.round((lengthMs / 1000) * 30);
  const paintFrame = (ms: number) => paint(ctx, scenes, Math.min(lengthMs - 1, ms), lengthMs);
  if (window.VideoEncoder) {
    const { Output, BufferTarget, Mp4OutputFormat, CanvasSource, canEncodeVideo } =
      await import('mediabunny');
    const options = { width: 720, height: 1280, bitrate: 4_000_000 };
    for (const codec of ['avc', 'vp9'] as const) {
      if (!(await canEncodeVideo(codec, options))) continue;
      const target = new BufferTarget();
      const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target });
      const source = new CanvasSource(canvas, { codec, bitrate: options.bitrate });
      output.addVideoTrack(source, { frameRate: 30 });
      try {
        await output.start();
        for (let n = 0; n < frames; n++) {
          signal.throwIfAborted();
          paintFrame((n * 1000) / 30);
          await source.add(n / 30, 1 / 30);
          if (n % 5 === 0) progress(Math.floor((n / frames) * 100));
        }
        await output.finalize();
        return new Blob([target.buffer!], { type: 'video/mp4' });
      } catch (error) {
        await output.cancel().catch(() => {});
        if (signal.aborted) throw error;
      }
    }
  }
  signal.throwIfAborted();
  if (!window.MediaRecorder || !canvas.captureStream)
    throw new Error('Try a current desktop browser to export video.');
  paintFrame(0);
  const stream = canvas.captureStream(30);
  try {
    const mimeType = ['video/mp4', 'video/webm;codecs=vp8', 'video/webm'].find((t) =>
      MediaRecorder.isTypeSupported(t),
    );
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 });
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
      recorder.ondataavailable = ({ data }) => {
        if (data.size) chunks.push(data);
      };
      recorder.onerror = () => {
        clean();
        reject(new Error('Video encoding failed.'));
      };
      recorder.onstop = () => {
        clean();
        if (chunks.length && drawnFrames >= 30) resolve(new Blob(chunks, { type: recorder.mimeType }));
        else
          reject(
            new Error('Video rendering was interrupted. Keep the report tab visible and reopen the report.'),
          );
      };
      let drawnFrames = 0;
      const draw = () => {
        drawnFrames += 1;
        const elapsed = performance.now() - start;
        paintFrame(elapsed);
        progress(Math.min(99, Math.floor((elapsed / lengthMs) * 100)));
      };
      recorder.start();
      signal.addEventListener('abort', abort, { once: true });
      frame = window.setInterval(draw, 1000 / 30);
      timer = window.setTimeout(() => recorder.stop(), lengthMs);
    });
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
}

export default function ReportPromo(props: Brief & { defaultLengthMs?: VideoLength }) {
  const [open, setOpen] = useState(false);
  const next = useRef<Cut>(3);
  const defaultLengthMs =
    props.defaultLengthMs ?? (/missed lead|appointment|patient|quote|booking/i.test(props.title) ? 10000 : undefined);
  return (
    <>
      <button type="button" className="ea-primary print:hidden" onClick={() => setOpen(true)}>
        Create promotional video
      </button>
      <SlideStudio brief={props} />
      {open &&
        createPortal(
          <Studio
            key={JSON.stringify(props)}
            brief={props}
            initial={next.current}
            defaultLengthMs={defaultLengthMs}
            close={(cut) => {
              next.current = ((cut + 1) % cuts.length) as Cut;
              setOpen(false);
            }}
          />,
          document.body,
        )}
    </>
  );
}
function Studio({ brief, initial, defaultLengthMs, close }: {
  brief: Brief;
  initial: Cut;
  defaultLengthMs?: VideoLength;
  close: (c: Cut) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [script, setScript] = useState(() => story(brief, initial));
  const [playing, play] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [time, seek] = useState(0);
  const [lengthMs, setLengthMs] = useState<VideoLength>(defaultLengthMs ?? 15000);
  const [percent, progress] = useState(0);
  const [exporting, busy] = useState(false);
  const [error, fail] = useState('');
  const [file, setFile] = useState<{ url: string; extension: string; blob: Blob }>();
  const [saveStatus, setSaveStatus] = useState('');
  const job = useRef<AbortController>();
  const pos = useRef(0);
  const go = (n: number) => {
    pos.current = n;
    seek(n);
  };
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => {
      job.current?.abort();
      el.close();
    };
  }, []);
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.url);
    },
    [file],
  );
  const scrub = playing ? 0 : time;
  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!;
    let id = 0;
    const start = performance.now() - pos.current;
    function draw() {
      const ms = playing ? (performance.now() - start) % lengthMs : pos.current;
      paint(ctx, script, Math.min(lengthMs - 1, ms), lengthMs);
      if (playing) {
        go(ms);
        id = requestAnimationFrame(draw);
      }
    }
    draw();
    return () => cancelAnimationFrame(id);
  }, [playing, script, scrub, lengthMs]);
  function change(value: Story) {
    setFile(undefined);
    fail('');
    setSaveStatus('');
    setScript(value);
  }
  async function encode() {
    const controller = new AbortController();
    job.current = controller;
    progress(0);
    busy(true);
    fail('');
    go(0);
    play(true);
    try {
      const blob = await render(script, lengthMs, controller.signal, progress);
      if (!controller.signal.aborted)
        setFile({
          url: URL.createObjectURL(blob),
          extension: blob.type.includes('mp4') ? 'mp4' : 'webm',
          blob,
        });
    } catch (e) {
      if (!controller.signal.aborted) fail(e instanceof Error ? e.message : 'Could not create video.');
    } finally {
      busy(false);
      play(false);
      go(lengthMs - 1);
    }
  }
  const filename =
    brief.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') +
    '-' +
    (script.cut + 1) +
    '-' +
    lengthMs / 1000 +
    's' +
    '.' +
    (file?.extension ?? 'mp4');
  async function saveToDevice() {
    if (!file) return;
    const picker = (window as SavePickerWindow).showSaveFilePicker;
    fail('');
    setSaveStatus('');
    if (picker) {
      try {
        const handle = await picker.call(window, {
          suggestedName: filename,
          types: [
            {
              description: 'Video file',
              accept: { 'video/mp4': ['.mp4'], 'video/webm': ['.webm'] },
            },
          ],
        });
        const writable = await handle.createWritable();
        await writable.write(file.blob);
        await writable.close();
        setSaveStatus('Video saved.');
        return;
      } catch (e) {
        // AbortError = user cancelled the picker; anything else (picker
        // refused in this context) falls through to a normal download.
        if (e instanceof DOMException && e.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(file.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    setSaveStatus('Video download started.');
  }
  return (
    <dialog
      ref={dialog}
      onCancel={() => close(script.cut)}
      aria-label="Video studio"
      className="m-auto w-[min(94vw,800px)] max-h-[92dvh] rounded-2xl bg-stone-50 p-4 text-slate-900 backdrop:bg-black/60 print:hidden"
    >
      <div className="flex items-center justify-between mb-3">
        <strong>Video studio · {lengthMs / 1000}s · 9:16</strong>
        <button className="p-2 underline" type="button" onClick={() => close(script.cut)}>
          Close
        </button>
      </div>
      <div className="grid gap-5 sm:grid-cols-[40%_1fr]">
        <div>
          <canvas
            ref={canvas}
            width="360"
            height="640"
            className="mx-auto max-h-[58dvh] w-auto max-w-full rounded-xl"
          />
          {script.walkthrough?.path && (
            <p className="mt-2 break-all text-center text-xs text-slate-600">
              Final CTA destination: <a className="underline" href={script.walkthrough.path}>{script.walkthrough.path}</a>
            </p>
          )}
          <div className="mt-2 flex gap-2">
            <button type="button" disabled={exporting} onClick={() => play(!playing)}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <input
              className="min-w-0 flex-1"
              type="range"
              min="0"
              max={lengthMs - 1}
              aria-label="Preview time"
              value={Math.floor(time)}
              disabled={exporting}
              onChange={(e) => {
                play(false);
                go(+e.target.value);
              }}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold">
            Video length
            <select
              className="mt-1 block w-full rounded-lg border bg-white p-2 text-sm font-normal"
              value={lengthMs}
              disabled={exporting}
              onChange={(event) => {
                setFile(undefined);
                setSaveStatus('');
                setLengthMs(Number(event.target.value) as VideoLength);
                progress(0);
                fail('');
                go(0);
              }}
            >
              <option value={5000}>5 seconds · quick story</option>
              <option value={10000}>10 seconds · focused story</option>
              <option value={15000}>15 seconds · full walkthrough</option>
            </select>
          </label>
          <fieldset disabled={exporting}>
            <legend className="font-bold mb-2">Choose a cut</legend>
            <div className="flex gap-1 flex-wrap">
              {cuts.map((label, j) => (
                <button
                  type="button"
                  key={label}
                  aria-pressed={script.cut === j}
                  className={
                    'rounded-lg p-2 text-sm ' + (script.cut === j ? 'bg-teal-900 text-white' : 'bg-stone-200')
                  }
                  onClick={() => {
                    change(story(brief, j as Cut));
                    go(0);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            {script.lines.map((value, j) => (
              <label key={j} className="block mt-2 text-xs font-bold">
                {script.labels[j]}
                <textarea
                  rows={2}
                  className="block w-full bg-white border rounded-lg p-2 text-sm font-normal"
                  value={value}
                  onFocus={() => {
                    play(false);
                    const lineTimes = script.walkthrough
                      ? lengthMs === 10000
                        ? [550, 2500, 2500, 6800, 7000]
                        : lengthMs === 5000
                          ? [300, 1300, 1300, 3200, 3200]
                        : [900, 6100, 6100, 11200, 11200]
                      : lengthMs === 10000
                        ? [700, 2800, 5900, 7900]
                        : lengthMs === 5000
                          ? [300, 1500, 2800, 4100]
                        : [850, 4100, 8400, 12800];
                    go(lineTimes[j]);
                  }}
                  maxLength={180}
                  onChange={(e) =>
                    change({ ...script, lines: script.lines.map((x, k) => (k === j ? e.target.value : x)) })
                  }
                />
              </label>
            ))}
          </fieldset>
          <p className="my-3 text-xs">
            Switching cuts resets the script. Check figures and private details before sharing. Keep this tab
            visible during export.
          </p>
          {file ? (
            <div className="flex flex-wrap gap-2">
              <button type="button" className="ea-primary" onClick={saveToDevice}>
                Save video as…
              </button>
              <a className="ea-secondary" href={file.url} download={filename}>
                Download video
              </a>
            </div>
          ) : (
            <button
              type="button"
              className="ea-primary"
              disabled={exporting || script.lines.some((x) => !x.trim())}
              onClick={encode}
            >
              {exporting ? 'Rendering ' + percent + '%' : 'Export video'}
            </button>
          )}
          {saveStatus && <p role="status">{saveStatus}</p>}
          {error && <p role="alert">{error}</p>}
        </div>
      </div>
    </dialog>
  );
}
