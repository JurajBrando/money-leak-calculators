import ReportCsv from '@/components/ReportCsv';
import { secondaryAction } from '@/lib/toolUi';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { buttonClass, inputClass } from './LeadMagnetTool';
import { exportPortraitClip } from '@/lib/portraitClip';

export default function VerticalClipTool() {
  const [fileUrl, setFileUrl] = useState('');
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState('0');
  const [end, setEnd] = useState('');
  const [fit, setFit] = useState('contain');
  const [caption, setCaption] = useState('');
  const [audio, setAudio] = useState(true);
  const [progress, setProgress] = useState<number>();
  const [output, setOutput] = useState<{ url: string; extension: string }>();
  const [error, setError] = useState('');
  const activity = useRef<AbortController>();
  useEffect(() => () => activity.current?.abort(), []);
  useEffect(() => () => { if (fileUrl) URL.revokeObjectURL(fileUrl); }, [fileUrl]);
  useEffect(() => () => { if (output) URL.revokeObjectURL(output.url); }, [output]);

  const busy = progress !== undefined;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (+end <= +start || +end > duration + 0.000001 || +end - +start > 60) {
      setError('Choose a range within the source video, up to 60 seconds long.');
      return;
    }
    const controller = new AbortController();
    activity.current = controller;
    setProgress(0);
    setOutput(undefined);
    try {
      const result = await exportPortraitClip({
        url: fileUrl, start: +start, end: Math.min(+end, duration), fit, caption, audio,
        signal: controller.signal, progress: setProgress,
      });
      setOutput({ url: URL.createObjectURL(result.blob), extension: result.extension });
    } catch (problem) {
      if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : 'Could not export this clip.');
    } finally { setProgress(undefined); }
  };

  return (
    <article className="mt-6 max-w-3xl">
      <h2 className="text-2xl font-bold">Vertical Video Clip Maker</h2>
      <p className="mt-2 text-slate-600">Turn a selected part of a video into a 9:16 clip. Add an optional on-screen caption. The file stays in your browser.</p>
      <form className="mt-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-5"
        onChange={() => { setOutput(undefined); setError(''); }} onSubmit={(event) => { void submit(event); }}>
        <label className="grid gap-1">Source video
          <input type="file" accept="video/*,.mp4,.webm,.mov" disabled={busy} onChange={(event) => {
            const file = event.target.files?.[0];
            setFileUrl(file ? URL.createObjectURL(file) : '');
            setDuration(0);
            setStart('0');
            setEnd('');
          }} />
        </label>
        {fileUrl && <video key={fileUrl} className="max-h-64 max-w-full rounded bg-slate-900" src={fileUrl} playsInline
          controls preload="metadata" onLoadedMetadata={(event) => {
            const length = event.currentTarget.duration;
            if (Number.isFinite(length) && length > 0) {
              setDuration(length);
              setEnd(String(Math.floor(Math.min(length, 15) * 100) / 100));
            }
          }}
          onError={() => { setDuration(0); setError('This browser could not open the source file. Try a supported MP4 or WebM.'); }} />}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1">Start time (seconds)
            <input className={inputClass} type="number" step="0.01" min="0" required disabled={busy} value={start}
              onChange={(event) => setStart(event.target.value)} />
          </label>
          <label className="grid gap-1">End time (seconds)
            <input className={inputClass} type="number" step="0.01" min="0.01" required disabled={busy} value={end}
              onChange={(event) => setEnd(event.target.value)} />
          </label>
          <label className="grid gap-1">Framing
            <select className={inputClass} disabled={busy} value={fit} onChange={(event) => setFit(event.target.value)}>
              <option value="contain">Keep the full frame</option>
              <option value="crop">Fill the vertical frame (center crop)</option>
            </select>
          </label>
          <label className="grid gap-1">On-screen caption (optional)
            <input className={inputClass} disabled={busy} maxLength={100} value={caption} onChange={(event) => setCaption(event.target.value)} />
          </label>
        </div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={audio} disabled={busy}
          onChange={(event) => setAudio(event.target.checked)} /> Keep source audio</label>
        <p className="text-sm text-slate-600">Clips can be up to 60 seconds. Keep this tab open while the clip exports in real time. The download is WebM or MP4, depending on browser support.</p>
        <div className="flex flex-wrap gap-3">
          <button className={buttonClass} disabled={!duration || busy}>Export vertical clip</button>
          {busy && <button className={secondaryAction} type="button" onClick={() => activity.current?.abort()}>Cancel export</button>}
        </div>
        {busy && <p role="status">Exporting… {Math.round(Math.max(0, Math.min(1, progress)) * 100)}%</p>}
        {error && <p role="alert" className="text-red-800">{error}</p>}
      </form>
      {output && <section className="mt-4 rounded-lg border border-slate-200 bg-white p-5">
        <h3 className="mb-2 font-bold">Exported clip</h3>
        <video className="mb-3 max-h-96 rounded bg-slate-900" src={output.url} controls playsInline />
        <a className={buttonClass} href={output.url} download={'vertical-clip.' + output.extension}>Download vertical clip</a>
        <div className="mt-2"><ReportCsv name="vertical-clip-settings" title="Vertical video clip export" summary="Your vertical clip export is ready."
          spec={{ id: 'tool-vertical-clip', kind: 'tool', hook: 'Have a long video that needs a clean vertical cut?',
            resultLabel: 'CLIP READY', path: '#tool-vertical-clip' }} rows={[
          ['Start time (seconds)', start], ['End time (seconds)', end], ['Framing', fit], ['Caption', caption],
          ['Source audio', audio ? 'Kept' : 'Muted'], ['Export format', output.extension],
        ]} /></div>
      </section>}
    </article>
  );
}
