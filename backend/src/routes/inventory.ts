import { Router } from 'express';
import pool from '../db';

const router = Router();

// GET product list for Entry page
router.get('/product/list', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.product_id, p.product_index, p.product_name, c.cat_desc, co.company_name, u.unit_desc
       FROM product p
       JOIN company co ON co.company_id = p.product_company_id AND co.active = 1
       JOIN unit u ON u.unit_id = p.product_unit_id AND u.active = 1
       JOIN category c ON c.cat_id = p.product_cat_id AND c.active = 1
       WHERE p.active = 1
       ORDER BY p.product_index, p.product_id`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products for inventory' });
  }
});

// POST insert batch of inventory entries
router.post('/product/list', async (req, res) => {
  try {
    const body = req.body as {
      date: string; // DD/MM/YYYY
      batch_id: string;
      items: { product_id: number; current_storage: number; order_quantity: number }[];
    };
    const { date, batch_id, items } = body;
    if (!date || !batch_id || !Array.isArray(items)) {
      return res.status(400).json({ error: 'Expected { date, batch_id, items }' });
    }
    // Parse DD/MM/YYYY to YYYY-MM-DD for MySQL
    const [d, m, y] = date.split('/');
    const mysqlDate = `${y}-${m!.padStart(2, '0')}-${d!.padStart(2, '0')}`;

    const conn = await pool.getConnection();
    try {
      for (const item of items) {
        await conn.query(
          'INSERT INTO inventory (inven_product_id, inven_storage, inven_order_quantity, inven_date, inven_batch_id) VALUES (?, ?, ?, ?, ?)',
          [item.product_id, item.current_storage, item.order_quantity, mysqlDate, batch_id]
        );
      }
      res.json({ success: true, count: items.length });
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save inventory batch' });
  }
});

export default router;
