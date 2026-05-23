import { useEffect, useState } from 'react';
import { api } from '../api';

type Company = { company_id: number; company_name: string };
type Unit = { unit_id: number; unit_desc: string };
type Category = { cat_id: number; cat_desc: string };
type ProductRow = {
  product_id: number;
  product_index: number;
  product_name: string;
  cat_id: number;
  cat_desc: string;
  company_id: number;
  company_name: string;
  unit_id: number;
  unit_desc: string;
};

const TABS = ['Product Setting', 'Unit Setting', 'Category Setting', 'Company Setting'] as const;
type TabId = (typeof TABS)[number];

function companiesForProduct(row: ProductRow, companies: Company[]): Company[] {
  if (row.company_id && !companies.some((c) => c.company_id === row.company_id)) {
    return [...companies, { company_id: row.company_id, company_name: row.company_name || '(removed)' }];
  }
  return companies;
}

function unitsForProduct(row: ProductRow, units: Unit[]): Unit[] {
  if (row.unit_id && !units.some((u) => u.unit_id === row.unit_id)) {
    return [...units, { unit_id: row.unit_id, unit_desc: row.unit_desc || '(removed)' }];
  }
  return units;
}

function categoriesForProduct(row: ProductRow, categories: Category[]): Category[] {
  if (row.cat_id && !categories.some((c) => c.cat_id === row.cat_id)) {
    return [...categories, { cat_id: row.cat_id, cat_desc: row.cat_desc || '(removed)' }];
  }
  return categories;
}

function SettingsPage() {
  const [openTab, setOpenTab] = useState<TabId | null>('Company Setting');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [successFading, setSuccessFading] = useState(false);

  useEffect(() => {
    if (!successMessage) {
      setSuccessFading(false);
      return;
    }
    setSuccessFading(false);
    const fadeTimer = window.setTimeout(() => setSuccessFading(true), 5000);
    const clearTimer = window.setTimeout(() => {
      setSuccessMessage(null);
      setSuccessFading(false);
    }, 5500);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(clearTimer);
    };
  }, [successMessage]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [c, u, cat, p] = await Promise.all([
        api.setting.company.list(),
        api.setting.unit.list(),
        api.setting.category.list(),
        api.setting.product.list(),
      ]);
      setCompanies(c);
      setUnits(u);
      setCategories(cat);
      setProducts(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const refreshProducts = async () => {
    const p = await api.setting.product.list();
    setProducts(p);
  };

  const saveCompanies = async () => {
    setSaving(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const updated = await api.setting.company.save(companies);
      setCompanies(updated);
      setSuccessMessage('Company settings saved successfully.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };
  const saveUnits = async () => {
    setSaving(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const updated = await api.setting.unit.save(units);
      setUnits(updated);
      setSuccessMessage('Unit settings saved successfully.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };
  const saveCategories = async () => {
    setSaving(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const updated = await api.setting.category.save(categories);
      setCategories(updated);
      setSuccessMessage('Category settings saved successfully.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };
  const saveProducts = async () => {
    setSaving(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const payload = products.map((row) => ({
        product_id: row.product_id,
        product_index: row.product_index,
        product_name: row.product_name,
        product_cat_id: row.cat_id,
        product_unit_id: row.unit_id,
        product_company_id: row.company_id,
      }));
      const updated = await api.setting.product.save(payload);
      setProducts(updated);
      setSuccessMessage('Product settings saved successfully.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const addCompany = () => setCompanies((prev) => [...prev, { company_id: 0, company_name: '' }]);
  const addUnit = () => setUnits((prev) => [...prev, { unit_id: 0, unit_desc: '' }]);
  const addCategory = () => setCategories((prev) => [...prev, { cat_id: 0, cat_desc: '' }]);
  const addProduct = () => {
    if (!categories.length || !units.length || !companies.length) {
      setError('Add at least one category, unit, and company first.');
      return;
    }
    const maxIndex = products.length ? Math.max(...products.map((p) => p.product_index)) : 0;
    setProducts((prev) => [
      ...prev,
      {
        product_id: 0,
        product_index: maxIndex + 1,
        product_name: '',
        cat_id: categories[0].cat_id,
        cat_desc: categories[0].cat_desc,
        company_id: companies[0].company_id,
        company_name: companies[0].company_name,
        unit_id: units[0].unit_id,
        unit_desc: units[0].unit_desc,
      },
    ]);
  };

  const updateCompany = (i: number, company_name: string) => {
    setCompanies((prev) => prev.map((c, j) => (j === i ? { ...c, company_name } : c)));
  };
  const updateUnit = (i: number, unit_desc: string) => {
    setUnits((prev) => prev.map((u, j) => (j === i ? { ...u, unit_desc } : u)));
  };
  const updateCategory = (i: number, cat_desc: string) => {
    setCategories((prev) => prev.map((c, j) => (j === i ? { ...c, cat_desc } : c)));
  };
  const updateProduct = (
    i: number,
    field: keyof ProductRow,
    value: string | number
  ) => {
    setProducts((prev) => {
      const next = [...prev];
      (next[i] as Record<string, unknown>)[field] = value;
      if (field === 'cat_id') {
        const cat = categories.find((c) => c.cat_id === value);
        if (cat) {
          next[i].cat_desc = cat.cat_desc;
        }
      }
      if (field === 'company_id') {
        const co = companies.find((c) => c.company_id === value);
        if (co) {
          next[i].company_name = co.company_name;
        }
      }
      if (field === 'unit_id') {
        const u = units.find((u) => u.unit_id === value);
        if (u) {
          next[i].unit_desc = u.unit_desc;
        }
      }
      return next;
    });
  };

  const deleteCompany = async (i: number) => {
    const c = companies[i];
    if (c.company_id === 0) {
      setCompanies((prev) => prev.filter((_, j) => j !== i));
      return;
    }
    setError(null);
    try {
      await api.setting.company.delete(c.company_id);
      setCompanies((prev) => prev.filter((_, j) => j !== i));
      await refreshProducts();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete');
    }
  };
  const deleteUnit = async (i: number) => {
    const u = units[i];
    if (u.unit_id === 0) {
      setUnits((prev) => prev.filter((_, j) => j !== i));
      return;
    }
    setError(null);
    try {
      await api.setting.unit.delete(u.unit_id);
      setUnits((prev) => prev.filter((_, j) => j !== i));
      await refreshProducts();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete');
    }
  };
  const deleteCategory = async (i: number) => {
    const c = categories[i];
    if (c.cat_id === 0) {
      setCategories((prev) => prev.filter((_, j) => j !== i));
      return;
    }
    setError(null);
    try {
      await api.setting.category.delete(c.cat_id);
      setCategories((prev) => prev.filter((_, j) => j !== i));
      await refreshProducts();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete');
    }
  };
  const deleteProduct = async (i: number) => {
    const row = products[i];
    if (row.product_id === 0) {
      setProducts((prev) => prev.filter((_, j) => j !== i));
      return;
    }
    setError(null);
    try {
      await api.setting.product.delete(row.product_id);
      setProducts((prev) => prev.filter((_, j) => j !== i));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  if (loading) {
    return (
      <div className="text-slate-600 py-8">Loading settings…</div>
    );
  }

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
      {successMessage && (
        <div
          className={`bg-green-100 border border-green-300 text-green-800 px-4 py-2 rounded transition-opacity duration-500 ${
            successFading ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {successMessage}
        </div>
      )}
      {error && (
        <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-2 rounded">
          {error}
        </div>
      )}
      <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
        {TABS.map((tab) => (
          <div key={tab} className="border-b border-slate-200 last:border-b-0">
            <button
              type="button"
              onClick={() => setOpenTab(openTab === tab ? null : tab)}
              className="w-full px-4 py-3 flex justify-between items-center bg-slate-50 hover:bg-slate-100 text-left font-medium"
            >
              {tab}
              <span className="text-slate-500">{openTab === tab ? '▼' : '▶'}</span>
            </button>
            {openTab === tab && (
              <div className="p-4 bg-white border-t border-slate-100">
                {tab === 'Company Setting' && (
                  <>
                    <div className="space-y-2 mb-4">
                      {companies.map((c, i) => (
                        <div key={i} className="flex gap-2 items-center">
                          <label className="w-24 text-slate-600">Company</label>
                          <input
                            className="flex-1 border border-slate-300 rounded px-3 py-2"
                            value={c.company_name}
                            onChange={(e) => updateCompany(i, e.target.value)}
                            placeholder="Company name"
                          />
                          <button
                            type="button"
                            onClick={() => deleteCompany(i)}
                            className="px-3 py-2 rounded bg-red-100 text-red-700 hover:bg-red-200"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={addCompany}
                      className="bg-slate-700 text-white px-4 py-2 rounded hover:bg-slate-600"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={saveCompanies}
                      disabled={saving}
                      className="ml-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 disabled:opacity-50"
                    >
                      {saving ? 'Saving…' : 'Save'}
                    </button>
                  </>
                )}
                {tab === 'Unit Setting' && (
                  <>
                    <div className="space-y-2 mb-4">
                      {units.map((u, i) => (
                        <div key={i} className="flex gap-2 items-center">
                          <label className="w-24 text-slate-600">Unit</label>
                          <input
                            className="flex-1 border border-slate-300 rounded px-3 py-2"
                            value={u.unit_desc}
                            onChange={(e) => updateUnit(i, e.target.value)}
                            placeholder="Unit"
                          />
                          <button
                            type="button"
                            onClick={() => deleteUnit(i)}
                            className="px-3 py-2 rounded bg-red-100 text-red-700 hover:bg-red-200"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={addUnit}
                      className="bg-slate-700 text-white px-4 py-2 rounded hover:bg-slate-600"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={saveUnits}
                      disabled={saving}
                      className="ml-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 disabled:opacity-50"
                    >
                      {saving ? 'Saving…' : 'Save'}
                    </button>
                  </>
                )}
                {tab === 'Category Setting' && (
                  <>
                    <div className="space-y-2 mb-4">
                      {categories.map((c, i) => (
                        <div key={i} className="flex gap-2 items-center">
                          <label className="w-24 text-slate-600">Category</label>
                          <input
                            className="flex-1 border border-slate-300 rounded px-3 py-2"
                            value={c.cat_desc}
                            onChange={(e) => updateCategory(i, e.target.value)}
                            placeholder="Category"
                          />
                          <button
                            type="button"
                            onClick={() => deleteCategory(i)}
                            className="px-3 py-2 rounded bg-red-100 text-red-700 hover:bg-red-200"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={addCategory}
                      className="bg-slate-700 text-white px-4 py-2 rounded hover:bg-slate-600"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={saveCategories}
                      disabled={saving}
                      className="ml-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 disabled:opacity-50"
                    >
                      {saving ? 'Saving…' : 'Save'}
                    </button>
                  </>
                )}
                {tab === 'Product Setting' && (
                  <>
                    <p className="text-slate-600 text-sm mb-2">
                      Products are ordered by Index. Add at least one Category, Unit, and Company first.
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="border p-2 text-left">Index</th>
                            <th className="border p-2 text-left">Product Name</th>
                            <th className="border p-2 text-left">Category</th>
                            <th className="border p-2 text-left">Unit</th>
                            <th className="border p-2 text-left">Company</th>
                            <th className="border p-2 w-20">Delete</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...products]
                            .sort((a, b) => a.product_index - b.product_index)
                            .map((row, displayIdx) => {
                              const idx = products.indexOf(row);
                              return (
                                <tr key={row.product_id ? row.product_id : `new-${idx}-${displayIdx}`}>
                                  <td className="border p-1">
                                    <select
                                      className="w-16 border rounded px-1 py-1"
                                      value={row.product_index}
                                      onChange={(e) => updateProduct(idx, 'product_index', Number(e.target.value))}
                                    >
                                      {products.map((_, k) => (
                                        <option key={k} value={k + 1}>
                                          {k + 1}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td className="border p-1">
                                    <input
                                      className="w-full border rounded px-2 py-1"
                                      value={row.product_name}
                                      onChange={(e) => updateProduct(idx, 'product_name', e.target.value)}
                                    />
                                  </td>
                                  <td className="border p-1">
                                    <select
                                      className="w-full border rounded px-1 py-1"
                                      value={row.cat_id}
                                      onChange={(e) => updateProduct(idx, 'cat_id', Number(e.target.value))}
                                    >
                                      {categoriesForProduct(row, categories).map((c) => (
                                        <option key={c.cat_id} value={c.cat_id}>
                                          {c.cat_desc}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td className="border p-1">
                                    <select
                                      className="w-full border rounded px-1 py-1"
                                      value={row.unit_id}
                                      onChange={(e) => updateProduct(idx, 'unit_id', Number(e.target.value))}
                                    >
                                      {unitsForProduct(row, units).map((u) => (
                                        <option key={u.unit_id} value={u.unit_id}>
                                          {u.unit_desc}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td className="border p-1">
                                    <select
                                      className="w-full border rounded px-1 py-1"
                                      value={row.company_id}
                                      onChange={(e) => updateProduct(idx, 'company_id', Number(e.target.value))}
                                    >
                                      {companiesForProduct(row, companies).map((c) => (
                                        <option key={c.company_id} value={c.company_id}>
                                          {c.company_name}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td className="border p-1">
                                    <button
                                      type="button"
                                      onClick={() => deleteProduct(idx)}
                                      className="px-2 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200 text-sm"
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={addProduct}
                        className="bg-slate-700 text-white px-4 py-2 rounded hover:bg-slate-600"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={saveProducts}
                        disabled={saving}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 disabled:opacity-50"
                      >
                        {saving ? 'Saving…' : 'Save'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default SettingsPage;
