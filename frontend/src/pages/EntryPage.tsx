import { useEffect, useState, useMemo, useRef } from 'react';
import { api } from '../api';
import {
  loadInventoryDraft,
  saveInventoryDraft,
  type InventoryDraftRow,
} from '../inventoryDraft';

type Product = {
  product_id: number;
  product_index: number;
  product_name: string;
  cat_desc: string;
  company_name: string;
  unit_desc: string;
};

function formatDDMMYYYY(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function dateToIso(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function ddmmyyyyToIso(value: string): string {
  const [d, m, y] = value.split('/');
  if (!d || !m || !y) return dateToIso(new Date());
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

function isoToDdmmyyyy(iso: string): string {
  const [y, m, d] = iso.split('-');
  if (!d || !m || !y) return formatDDMMYYYY(new Date());
  return `${d}/${m}/${y}`;
}

function randomBatchId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 15; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

function EntryPage() {
  const [list, setList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateIso, setDateIso] = useState(() => dateToIso(new Date()));
  const [batchId] = useState(() => randomBatchId());
  const [rows, setRows] = useState<Record<number, InventoryDraftRow>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const skipDraftSaveRef = useRef(false);

  useEffect(() => {
    api.inventory
      .productList()
      .then((data) => {
        setList(data);
        const draft = loadInventoryDraft();
        if (draft?.rows) setRows(draft.rows);
        if (draft?.date) setDateIso(ddmmyyyyToIso(draft.date));
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const sorted = useMemo(
    () =>
      [...list].sort(
        (a, b) => a.product_index - b.product_index || a.product_id - b.product_id
      ),
    [list]
  );

  const updateRow = (productId: number, field: 'current_storage' | 'order_quantity', value: number) => {
    setRows((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        [field]: value,
      },
    }));
  };

  useEffect(() => {
    if (skipDraftSaveRef.current) {
      skipDraftSaveRef.current = false;
      return;
    }
    saveInventoryDraft({ date: isoToDdmmyyyy(dateIso), batchId, rows });
  }, [dateIso, batchId, rows]);

  const handleSubmit = async () => {
    const items = sorted.map((p) => ({
      product_id: p.product_id,
      current_storage: rows[p.product_id]?.current_storage ?? 0,
      order_quantity: rows[p.product_id]?.order_quantity ?? 0,
    }));
    setSubmitting(true);
    setError(null);
    setSuccess(false);
    try {
      const date = isoToDdmmyyyy(dateIso);
      await api.inventory.submitBatch({
        date,
        batch_id: batchId,
        items,
      });
      const submittedRows = Object.fromEntries(
        items.map((item) => [
          item.product_id,
          { current_storage: item.current_storage, order_quantity: item.order_quantity },
        ])
      );
      saveInventoryDraft({ date, batchId, rows: submittedRows });
      skipDraftSaveRef.current = true;
      setSuccess(true);
      setRows({});
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-slate-600 py-8">Loading product list…</div>;
  }
  if (error && !submitting) {
    return (
      <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-2 rounded">
        {error}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Product Entry</h1>
      <p className="text-slate-600 mb-4">
        Enter the batch date and fill in Current Storage and Order Quantity for each product, then submit.
      </p>
      {success && (
        <div className="bg-green-100 border border-green-300 text-green-800 px-4 py-2 rounded mb-4">
          Batch saved successfully.
        </div>
      )}
      {error && submitting && (
        <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-2 rounded mb-4">
          {error}
        </div>
      )}
      <div className="flex flex-wrap gap-4 mb-4 items-center">
        <label className="flex items-center gap-2">
          <span className="text-slate-700 font-medium">Date</span>
          <input
            type="date"
            className="border border-slate-300 rounded px-3 py-2"
            value={dateIso}
            onChange={(e) => setDateIso(e.target.value)}
          />
        </label>
        <span className="text-slate-500 text-sm">Batch ID: {batchId}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse bg-white rounded-lg border border-slate-200 shadow-sm">
          <thead>
            <tr className="bg-slate-700 text-white">
              <th className="border border-slate-400 p-2 text-left">ID</th>
              <th className="border border-slate-400 p-2 text-left">Product Name</th>
              <th className="border border-slate-400 p-2 text-left">Category</th>
              <th className="border border-slate-400 p-2 text-left">Unit</th>
              <th className="border border-slate-400 p-2 text-left">Company</th>
              <th className="border border-slate-400 p-2 text-left">Current Storage</th>
              <th className="border border-slate-400 p-2 text-left">Order Quantity</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => (
              <tr key={row.product_id} className="hover:bg-slate-50">
                <td className="border border-slate-300 p-2">{row.product_id}</td>
                <td className="border border-slate-300 p-2">{row.product_name}</td>
                <td className="border border-slate-300 p-2">{row.cat_desc}</td>
                <td className="border border-slate-300 p-2">{row.unit_desc}</td>
                <td className="border border-slate-300 p-2">{row.company_name}</td>
                <td className="border border-slate-300 p-2">
                  <input
                    type="number"
                    min={0}
                    max={9999999999}
                    className="w-28 border border-slate-300 rounded px-2 py-1 text-right"
                    value={rows[row.product_id]?.current_storage ?? ''}
                    onChange={(e) =>
                      updateRow(row.product_id, 'current_storage', parseInt(e.target.value, 10) || 0)
                    }
                  />
                </td>
                <td className="border border-slate-300 p-2">
                  <input
                    type="number"
                    min={0}
                    max={9999999999}
                    className="w-28 border border-slate-300 rounded px-2 py-1 text-right"
                    value={rows[row.product_id]?.order_quantity ?? ''}
                    onChange={(e) =>
                      updateRow(row.product_id, 'order_quantity', parseInt(e.target.value, 10) || 0)
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-500 disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Submit batch'}
        </button>
      </div>
    </div>
  );
}

export default EntryPage;
