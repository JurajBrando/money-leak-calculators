import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Images } from 'lucide-react';
import type { Brief } from '../lib/promoStory';
import { makeSlides, paintSlide, exportSlides } from '../lib/socialSlides';

export default function SlideStudio({ brief }: { brief: Brief }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="ea-secondary print:hidden" type="button" onClick={() => setOpen(true)}>
        <Images size={18} aria-hidden="true" /> Create slideshow
      </button>
      {open && createPortal(<Editor brief={brief} close={() => setOpen(false)} />, document.body)}
    </>
  );
}

function Editor({ brief, close }: { brief: Brief; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const [slides, setSlides] = useState(() => makeSlides(brief));
  const [index, select] = useState(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const slide = slides[index];
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    try {
      paintSlide(preview.current!, slide, index);
      setError('');
    } catch {
      setError('Could not draw the preview. Check the slide text.');
    }
  }, [slide, index]);
  async function save(single?: number) {
    setBusy(true);
    setProgress(0);
    setStatus('Starting…');
    setError('');
    try {
      const file = await exportSlides(slides, brief.title, single, (percent, message) => {
        setProgress(percent);
        setStatus(message);
      });
      if (!dialog.current?.open) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file.blob);
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      setProgress(100);
      setStatus('Download requested. Check your browser downloads.');
    } catch (reason) {
      setStatus('');
      setError(reason instanceof Error ? `Could not prepare slideshow: ${reason.message}` : 'Could not prepare the slideshow. Try saving one slide at a time.');
    } finally {
      setBusy(false);
    }
  }
  const invalid = slides.findIndex((s) => !s.headline.trim());
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      aria-label="Slideshow studio"
      className="m-auto w-[min(94vw,800px)] max-h-[92dvh] rounded-2xl bg-stone-50 p-4 text-slate-900 backdrop:bg-black/60 print:hidden"
    >
      <div className="flex items-center justify-between mb-3">
        <strong>Slideshow studio · 9:16</strong>
        <button type="button" className="p-2 underline" onClick={close}>
          Close
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-[40%_1fr]">
        <canvas
          ref={preview}
          width={1080}
          height={1920}
          className="mx-auto max-w-full rounded-xl"
          style={{ height: 'min(38dvh, 68vw)', width: 'auto', aspectRatio: '9 / 16' }}
          aria-label={'Slide ' + (index + 1) + ' of 5'}
        />
        <div className="min-w-0 space-y-3">
          <div className="flex gap-2" role="group" aria-label="Choose slide">
            {slides.map((_, n) => (
              <button
                type="button"
                key={n}
                onClick={() => select(n)}
                aria-label={'Edit slide ' + (n + 1)}
                aria-pressed={index === n}
                className={
                  'flex-1 rounded-lg min-h-11 font-bold ' +
                  (index === n ? 'bg-teal-900 text-white' : 'bg-stone-200')
                }
              >
                {n + 1}
              </button>
            ))}
          </div>
          {(['headline', 'body'] as const).map((field) => (
            <label key={field} className="block text-sm font-bold">
              {field === 'headline' ? 'Headline' : 'Supporting text'}
              <textarea
                rows={2}
                className="mt-1 block w-full rounded-lg border p-2 text-base font-normal"
                value={slide[field]}
                maxLength={field === 'headline' ? 150 : 180}
                onChange={(e) =>
                  setSlides(slides.map((s, n) => (n === index ? { ...s, [field]: e.target.value } : s)))
                }
              />
            </label>
          ))}
          <p className="text-sm">
            Review all five slides for private details. Unzip the file and upload the numbered PNGs in order
            to TikTok or your Reels editor.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || invalid !== -1}
              className="ea-primary"
              onClick={() => save()}
            >
              {busy ? `Preparing ${progress}%` : 'Download slideshow (ZIP)'}
            </button>
            <button
              type="button"
              disabled={busy || !slide.headline.trim()}
              className="ea-secondary"
              onClick={() => save(index)}
            >
              {busy ? `Preparing ${progress}%` : `Download slide ${index + 1} (PNG)`}
            </button>
          </div>
          <small>1080 × 1920 px · Created on this device</small>
          {(error || invalid !== -1) && (
            <p role="alert">{error || 'Add a headline to slide ' + (invalid + 1) + '.'}</p>
          )}
          {status && <p role="status">{status}</p>}
        </div>
      </div>
    </dialog>
  );
}
