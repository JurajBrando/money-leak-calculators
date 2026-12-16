import ToolView from './ToolView';
import type { ToolDef } from '@/lib/tools';

export default function ToolLandingPage({ tool }: { tool: ToolDef }) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <header className="mb-4">
        <h1 className="text-3xl font-bold text-slate-950">Missed Lead Follow-Up Calculator</h1>
        <p className="mt-2 max-w-3xl text-slate-600">
          Estimate how many extra jobs or appointments would cover a monthly follow-up cost. Use your own
          inquiry, reach, booking, job value, and contribution margin assumptions; the result is an estimate,
          not a forecast.
        </p>
      </header>
      <ToolView tool={tool} />
    </div>
  );
}
