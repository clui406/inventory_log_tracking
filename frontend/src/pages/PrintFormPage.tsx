import { useEffect, useState } from 'react';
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

function PrintFormPage() {
  const [list, setList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draftRows, setDraftRows] = useState<Record<number, InventoryDraftRow>>({});

  useEffect(() => {
    const refreshDraft = () => setDraftRows(loadInventoryDraft()?.rows ?? {});

    api.print
      .productList()
      .then(setList)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false));

    refreshDraft();
    window.addEventListener('focus', refreshDraft);
    window.addEventListener('storage', refreshDraft);
    return () => {
      window.removeEventListener('focus', refreshDraft);
      window.removeEventListener('storage', refreshDraft);
    };
  }, []);

  const hasDraftValues = Object.values(draftRows).some(
    (row) => row.current_storage !== undefined || row.order_quantity !== undefined
  );

  const handlePrint = () => window.print();

  if (loading) {
    return <div className="text-slate-600 py-8">Loading product list…</div>;
  }
  if (error) {
    return (
      <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-2 rounded">
        {error}
      </div>
    );
  }

  const sorted = [...list].sort(
    (a, b) => a.product_index - b.product_index || a.product_id - b.product_id
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4 print:hidden">
        <h1 className="text-2xl font-bold text-slate-800">Product Print Form</h1>
        <button
          type="button"
          onClick={handlePrint}
          className="bg-slate-700 text-white px-4 py-2 rounded hover:bg-slate-600"
        >
          Print
        </button>
      </div>
      <p className="text-slate-600 mb-4 print:hidden">
        {hasDraftValues
          ? 'Showing Current Storage and Order Quantity from Product Entry. Print when ready, or clear values on Entry to start a blank sheet.'
          : 'Print a blank sheet to fill in by hand, or enter values on Product Entry first — they will appear here automatically.'}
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
                  {formatInventoryCell(draftRows[row.product_id]?.current_storage)}
                </td>
                <td className="border border-slate-300 p-2 text-right">
                  {formatInventoryCell(draftRows[row.product_id]?.order_quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-slate-500 text-sm mt-2 print:hidden">
        Total: {sorted.length} product(s)
      </p>
    </div>
  );
}

export default PrintFormPage;
