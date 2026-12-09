import { clamp } from '@/lib/calculators';
import type { FieldDef } from '@/lib/calculators';

export function fieldValue(
  field: FieldDef,
  raw: string,
): number {
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return 0;
  return clamp(n, field.min, field.max);
}
