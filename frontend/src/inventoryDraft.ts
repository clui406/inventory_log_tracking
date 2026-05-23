const STORAGE_KEY = 'inventory-draft';

export type InventoryDraftRow = {
  current_storage?: number;
  order_quantity?: number;
};

export type InventoryDraft = {
  date?: string;
  batchId?: string;
  rows: Record<number, InventoryDraftRow>;
};

export function loadInventoryDraft(): InventoryDraft | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as InventoryDraft;
    if (!parsed?.rows || typeof parsed.rows !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveInventoryDraft(draft: InventoryDraft): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
}

export function formatInventoryCell(value: number | undefined): string {
  if (value === undefined || value === null) return '\u00a0';
  return String(value);
}
