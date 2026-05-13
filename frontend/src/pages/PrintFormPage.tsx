import { useEffect, useState } from 'react';
import { api } from '../api';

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

  useEffect(() => {
    api.print
      .productList()
      .then(setList)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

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
        Use this list to fill in Current Storage and Order Quantity by hand, then enter the data on the Product Entry page.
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
                <td className="border border-slate-300 p-2">&nbsp;</td>
                <td className="border border-slate-300 p-2">&nbsp;</td>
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
