const BASE = '/apis';

async function get<T>(path: string): Promise<T> {
  const r = await fetch(`${BASE}${path}`);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export const api = {
  setting: {
    company: {
      list: () => get<{ company_id: number; company_name: string }[]>('/setting/company/list'),
      save: (list: { company_id?: number; company_name: string }[]) =>
        post<{ company_id: number; company_name: string }[]>('/setting/company/list', list),
      delete: (company_id: number) => post<{ success: boolean }>('/setting/company/delete', { company_id }),
    },
    unit: {
      list: () => get<{ unit_id: number; unit_desc: string }[]>('/setting/unit/list'),
      save: (list: { unit_id?: number; unit_desc: string }[]) =>
        post<{ unit_id: number; unit_desc: string }[]>('/setting/unit/list', list),
      delete: (unit_id: number) => post<{ success: boolean }>('/setting/unit/delete', { unit_id }),
    },
    category: {
      list: () => get<{ cat_id: number; cat_desc: string }[]>('/setting/category/list'),
      save: (list: { cat_id?: number; cat_desc: string }[]) =>
        post<{ cat_id: number; cat_desc: string }[]>('/setting/category/list', list),
      delete: (cat_id: number) => post<{ success: boolean }>('/setting/category/delete', { cat_id }),
    },
    product: {
      list: () =>
        get<
          {
            product_id: number;
            product_index: number;
            product_name: string;
            cat_id: number;
            cat_desc: string;
            company_id: number;
            company_name: string;
            unit_id: number;
            unit_desc: string;
          }[]
        >('/setting/product/list'),
      save: (
        list: {
          product_id?: number;
          product_index: number;
          product_name: string;
          product_cat_id: number;
          product_unit_id: number;
          product_company_id: number;
        }[]
      ) =>
        post<
          {
            product_id: number;
            product_index: number;
            product_name: string;
            cat_id: number;
            cat_desc: string;
            company_id: number;
            company_name: string;
            unit_id: number;
            unit_desc: string;
          }[]
        >('/setting/product/list', list),
      delete: (product_id: number) => post<{ success: boolean }>('/setting/product/delete', { product_id }),
    },
  },
  print: {
    productList: () =>
      get<
        {
          product_id: number;
          product_index: number;
          product_name: string;
          cat_desc: string;
          company_name: string;
          unit_desc: string;
        }[]
      >('/print/product/list'),
    batchList: () =>
      get<{ batch_id: string; date: string; item_count: number }[]>('/print/batch/list'),
    batchDetail: (batchId: string) =>
      get<{
        batch_id: string;
        date: string;
        items: { product_id: number; current_storage: number; order_quantity: number }[];
      }>(`/print/batch/${encodeURIComponent(batchId)}`),
  },
  inventory: {
    productList: () =>
      get<
        {
          product_id: number;
          product_index: number;
          product_name: string;
          cat_desc: string;
          company_name: string;
          unit_desc: string;
        }[]
      >('/inventory/product/list'),
    submitBatch: (data: {
      date: string;
      batch_id: string;
      items: { product_id: number; current_storage: number; order_quantity: number }[];
    }) => post<{ success: boolean; count: number }>('/inventory/product/list', data),
  },
};
