import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api';
import {
  formatInventoryCell,
  loadInventoryDraft,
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

type BatchSummary = {
  batch_id: string;
  date: string;
  item_count: number;
};

type DataSource = 'blank' | 'draft' | string;

function itemsToRows(
  items: { product_id: number; current_storage: number; order_quantity: number }[]
): Record<number, InventoryDraftRow> {
  return Object.fromEntries(
    items.map((item) => [
      item.product_id,
      { current_storage: item.current_storage, order_quantity: item.order_quantity },
    ])
  );
}

function PrintFormPage() {
  const [list, setList] = useState<Product[]>([]);
  const [batches, setBatches] = useState<BatchSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [batchLoading, setBatchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<DataSource>('blank');
  const [displayRows, setDisplayRows] = useState<Record<number, InventoryDraftRow>>({});
  const [batchMeta, setBatchMeta] = useState<{ batch_id: string; date: string } | null>(null);
  const [draftAvailable, setDraftAvailable] = useState(false);
  const dataSourceRef = useRef<DataSource>('blank');

  const checkDraftAvailable = useCallback(() => {
    const draft = loadInventoryDraft()?.rows ?? {};
    return Object.values(draft).some(
      (row) => row.current_storage !== undefined || row.order_quantity !== undefined
    );
  }, []);

  const applyDataSource = useCallback(async (source: DataSource) => {
    dataSourceRef.current = source;
    setDataSource(source);
    setError(null);

    if (source === 'blank') {
      setDisplayRows({});
      setBatchMeta(null);
      return;
    }

    if (source === 'draft') {
      const draft = loadInventoryDraft();
      setDisplayRows(draft?.rows ?? {});
      setBatchMeta(
        draft?.batchId && draft?.date
          ? { batch_id: draft.batchId, date: draft.date }
          : null
      );
      return;
    }

    setBatchLoading(true);
    try {
      const detail = await api.print.batchDetail(source);
      setDisplayRows(itemsToRows(detail.items));
      setBatchMeta({ batch_id: detail.batch_id, date: detail.date });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load batch');
      setDisplayRows({});
      setBatchMeta(null);
    } finally {
      setBatchLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [products, batchList] = await Promise.all([
          api.print.productList(),
          api.print.batchList(),
        ]);
        if (cancelled) return;

        setList(products);
        setBatches(batchList);

        const draftHasValues = checkDraftAvailable();
        setDraftAvailable(draftHasValues);

        if (draftHasValues) {
          await applyDataSource('draft');
        } else if (batchList.length > 0) {
          await applyDataSource(batchList[0].batch_id);
        } else {
          await applyDataSource('blank');
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    const refreshDraft = () => {
      setDraftAvailable(checkDraftAvailable());
      void api.print
        .batchList()
        .then(setBatches)
        .catch(() => undefined);

      if (dataSourceRef.current !== 'draft') return;
      const draft = loadInventoryDraft();
      setDisplayRows(draft?.rows ?? {});
      setBatchMeta(
        draft?.batchId && draft?.date
          ? { batch_id: draft.batchId, date: draft.date }
          : null
      );
    };

    window.addEventListener('focus', refreshDraft);
    window.addEventListener('storage', refreshDraft);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', refreshDraft);
      window.removeEventListener('storage', refreshDraft);
    };
  }, [applyDataSource, checkDraftAvailable]);

  const handleSourceChange = (source: DataSource) => {
    void applyDataSource(source);
  };

  const handlePrint = () => window.print();

  const hasDisplayValues = Object.values(displayRows).some(
    (row) => row.current_storage !== undefined || row.order_quantity !== undefined
  );

  if (loading) {
    return <div className="text-slate-600 py-8">Loading product list…</div>;
  }

  const sorted = [...list].sort(
    (a, b) => a.product_index - b.product_index || a.product_id - b.product_id
  );

  const sourceLabel =
    dataSource === 'blank'
      ? 'Blank sheet'
      : dataSource === 'draft'
        ? 'Unsaved entry'
        : batches.find((b) => b.batch_id === dataSource)?.date ?? batchMeta?.date ?? '';

  return (
    <div>
      <div className="flex flex-wrap justify-between items-start gap-4 mb-4 print:hidden">
        <h1 className="text-2xl font-bold text-slate-800">Product Print Form</h1>
        <button
          type="button"
          onClick={handlePrint}
          disabled={batchLoading}
          className="bg-slate-700 text-white px-4 py-2 rounded hover:bg-slate-600 disabled:opacity-50"
        >
          Print
        </button>
      </div>

      <div className="flex flex-wrap gap-4 mb-4 items-end print:hidden">
        <label className="flex flex-col gap-1">
          <span className="text-slate-700 font-medium">Batch</span>
          <select
            className="border border-slate-300 rounded px-3 py-2 min-w-[280px] bg-white"
            value={dataSource}
            onChange={(e) => handleSourceChange(e.target.value as DataSource)}
            disabled={batchLoading}
          >
            <option value="blank">Blank sheet</option>
            {draftAvailable && <option value="draft">Current entry (unsaved)</option>}
            {batches.map((batch) => (
              <option key={batch.batch_id} value={batch.batch_id}>
                {batch.date} — {batch.batch_id} ({batch.item_count} items)
              </option>
            ))}
          </select>
        </label>
        {batchLoading && <span className="text-slate-500 text-sm pb-2">Loading batch…</span>}
      </div>

      {error && (
        <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-2 rounded mb-4 print:hidden">
          {error}
        </div>
      )}

      {batchMeta && dataSource !== 'blank' && (
        <p className="text-slate-700 mb-2 font-medium">
          Date: {batchMeta.date}
          <span className="text-slate-500 font-normal ml-3">Batch ID: {batchMeta.batch_id}</span>
        </p>
      )}

      <p className="text-slate-600 mb-4 print:hidden">
        {dataSource === 'blank'
          ? 'Blank sheet — print and fill in Current Storage and Order Quantity by hand.'
          : dataSource === 'draft'
            ? 'Showing unsaved values from Product Entry.'
            : `Showing saved batch from ${sourceLabel}.`}
      </p>

      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm print:text-black">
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
                <td className="border border-slate-300 p-2 text-right">
                  {formatInventoryCell(displayRows[row.product_id]?.current_storage)}
                </td>
                <td className="border border-slate-300 p-2 text-right">
                  {formatInventoryCell(displayRows[row.product_id]?.order_quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-slate-500 text-sm mt-2 print:hidden">
        Total: {sorted.length} product(s)
        {hasDisplayValues ? '' : ' — no storage/quantity values for this selection'}
      </p>
    </div>
  );
}

export default PrintFormPage;
