import { Router } from 'express';
import pool from '../db';

const router = Router();

// GET product list for Print Form page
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
    res.status(500).json({ error: 'Failed to fetch products for print' });
  }
});

export default router;
