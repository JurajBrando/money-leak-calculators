import { useEffect, useState } from 'react';

export default function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // clipboard unavailable; keep the readonly input so the user can copy manually
    }
  };

  return (
    <div>
      <p className="mb-1.5 text-[0.8rem] text-slate-500">
        Personalised link · Anyone with it can see these inputs
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          readOnly
          value={url}
          aria-label="Personalised link · Anyone with it can see these inputs"
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 rounded-md border border-slate-300 bg-stone-50 px-2.5 py-2 font-mono text-[0.8rem] text-slate-600 focus:border-teal-800 focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-teal-800"
        />
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-[0.9rem] font-medium text-slate-900 transition hover:border-slate-400 hover:bg-stone-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}
