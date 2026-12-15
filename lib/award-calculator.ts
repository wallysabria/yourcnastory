import content from '@/content/ui/award-calculator.json' with { type: 'json' };
export type TrainingPath = 'facility' | 'alternative' | 'community' | 'future';
export type Timing = 'completed' | 'planned' | 'both';
export type AddonId =
  'approval' | 'dsd' | 'implementation' | 'credentials' | 'supervisor' | 'clinical';
export type EstimateInput = {
  timing: Timing;
  completed: string;
  planned: string;
  selected: Partial<Record<AddonId, boolean>>;
  quantities: Partial<Record<AddonId, string>>;
};
export const initialInput: EstimateInput = {
  timing: 'both',
  completed: '0',
  planned: '0',
  selected: {},
  quantities: {},
};
export function wholeQuantity(value: string): number | null {
  if (!/^\d+$/.test(value)) return null;
  const count = Number(value);
  return Number.isSafeInteger(count) && Number.isSafeInteger(count * 2000) ? count : null;
}
export function calculateAwards(input: EstimateInput) {
  const completed = input.timing === 'planned' ? 0 : wholeQuantity(input.completed);
  const planned = input.timing === 'completed' ? 0 : wholeQuantity(input.planned);
  if (completed === null || planned === null) return null;
  const count = completed + planned;
  const rows: { id: string; label: string; count: number; rate: number; amount: number }[] = [];
  if (count)
    rows.push({ id: 'earn', label: content.baseLabel, count, rate: 2000, amount: count * 2000 });
  for (const addon of content.addons) {
    const id = addon.id as AddonId;
    if (!input.selected[id]) continue;
    const quantity = addon.unit === 'award' ? 1 : wholeQuantity(input.quantities[id] ?? '0');
    if (quantity === null || (addon.max !== undefined && quantity > addon.max)) return null;
    if (quantity)
      rows.push({
        id,
        label: addon.label,
        count: quantity,
        rate: addon.rate,
        amount: quantity * addon.rate,
      });
  }
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  if (!Number.isSafeInteger(total)) return null;
  return { rows, total, completed, planned };
}
