import { Router } from 'express';
import pool from '../db';
import { PRODUCT_LIST_DISPLAY_SELECT } from '../sql/productListSql';

const router = Router();

type BatchRow = {
  batch_id: string;
  date: string;
  item_count: number;
};

type BatchItemRow = {
  product_id: number;
  current_storage: number;
  order_quantity: number;
};

// GET distinct saved inventory batches (newest first)
router.get('/batch/list', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT inven_batch_id AS batch_id,
              DATE_FORMAT(inven_date, '%d/%m/%Y') AS date,
              SUM(IF(inven_order_quantity > 0, 1, 0)) AS item_count
       FROM inventory
       GROUP BY inven_batch_id, inven_date
       ORDER BY inven_date DESC, inven_batch_id DESC`
    );
    res.json(rows as BatchRow[]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch inventory batches' });
  }
});

// GET storage/qty per product for one batch
router.get('/batch/:batchId', async (req, res) => {
  try {
    const batchId = req.params.batchId;
    if (!batchId) {
      return res.status(400).json({ error: 'Batch ID is required' });
    }

    const [metaRows] = await pool.query(
      `SELECT inven_batch_id AS batch_id,
              DATE_FORMAT(inven_date, '%d/%m/%Y') AS date
       FROM inventory
       WHERE inven_batch_id = ?
       LIMIT 1`,
      [batchId]
    );
    const meta = (metaRows as { batch_id: string; date: string }[])[0];
    if (!meta) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    const [items] = await pool.query(
      `SELECT inven_product_id AS product_id,
              inven_storage AS current_storage,
              inven_order_quantity AS order_quantity
       FROM inventory
       WHERE inven_batch_id = ?
       ORDER BY inven_product_id`,
      [batchId]
    );

    res.json({
      batch_id: meta.batch_id,
      date: meta.date,
      items: items as BatchItemRow[],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch batch details' });
  }
});

// GET product list for Print Form page
router.get('/product/list', async (_req, res) => {
  try {
    const [rows] = await pool.query(PRODUCT_LIST_DISPLAY_SELECT);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products for print' });
  }
});

export default router;
