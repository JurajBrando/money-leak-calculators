import type { FieldDef } from '@/lib/calculators';
import { clamp } from '@/lib/calculators';

interface FieldProps {
  field: FieldDef;
  value: number;
  onChange: (id: string, raw: string) => void;
}

const affixes: Record<FieldDef['kind'], { pre?: string; post?: string }> = {
  money: { pre: '$' },
  pct: { post: '%' },
  x: { post: 'x' },
  num: {},
};

export default function Field({ field, value, onChange }: FieldProps) {
  const { pre, post } = affixes[field.kind];
  const slider = field.kind === 'pct' || field.kind === 'x';

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label
        htmlFor={`f-${field.id}`}
        className="text-[0.95rem] font-medium text-slate-900"
      >
        {field.label}
      </label>
      {field.hint ? (
        <p className="-mt-1 text-[0.82rem] leading-snug text-slate-500">
          {field.hint}
        </p>
      ) : null}
      <div className="flex min-w-0 flex-wrap items-center gap-3 sm:flex-nowrap">
        <div className="flex w-full max-w-[150px] flex-none items-center rounded-md border border-slate-300 bg-stone-50 px-2.5 transition-colors focus-within:border-teal-800 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-teal-800 hover:border-slate-400">
          {pre ? (
            <span className="font-mono text-[0.9rem] text-slate-500">{pre}</span>
          ) : null}
          <input
            id={`f-${field.id}`}
            type="number"
            inputMode="decimal"
            min={field.min}
            max={field.max}
            step={field.step}
            value={value}
            onChange={(e) => onChange(field.id, e.target.value)}
            className="w-full min-w-0 bg-transparent px-1 py-2 text-right font-mono text-[1rem] font-medium text-slate-900 outline-none"
            aria-label={field.label}
          />
          {post ? (
            <span className="font-mono text-[0.9rem] text-slate-500">
              {post}
            </span>
          ) : null}
        </div>
        {slider ? (
          <input
            type="range"
            min={field.min}
            max={field.max}
            step={field.step}
            value={value}
            onChange={(e) => onChange(field.id, e.target.value)}
            aria-label={`${field.label} slider`}
            className="min-w-0 flex-1"
          />
        ) : null}
      </div>
    </div>
  );
}

export function fieldValue(
  field: FieldDef,
  raw: string,
): number {
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return 0;
  return clamp(n, field.min, field.max);
}
