import { Router } from 'express';
import pool from '../db';

const router = Router();

// GET company list (active only)
router.get('/company/list', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT company_id, company_name FROM company WHERE active = 1 ORDER BY company_id');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
});

// POST company list (add/update)
router.post('/company/list', async (req, res) => {
  try {
    const list = req.body as { company_id?: number; company_name: string }[];
    if (!Array.isArray(list)) {
      return res.status(400).json({ error: 'Expected array of { company_id?, company_name }' });
    }
    for (const row of list) {
      if (row.company_id != null && row.company_id !== 0) {
        await pool.query('UPDATE company SET company_name = ? WHERE company_id = ?', [row.company_name, row.company_id]);
      } else {
        await pool.query('INSERT INTO company (company_name, active) VALUES (?, 1)', [row.company_name]);
      }
    }
    const [rows] = await pool.query('SELECT company_id, company_name FROM company WHERE active = 1 ORDER BY company_id');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update companies' });
  }
});

// POST company delete (soft: set active = 0)
router.post('/company/delete', async (req, res) => {
  try {
    const { company_id } = req.body as { company_id: number };
    if (company_id == null) {
      return res.status(400).json({ error: 'company_id required' });
    }
    await pool.query('UPDATE company SET active = 0 WHERE company_id = ?', [company_id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete company' });
  }
});

// GET unit list (active only)
router.get('/unit/list', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT unit_id, unit_desc FROM unit WHERE active = 1 ORDER BY unit_id');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch units' });
  }
});

// POST unit list (add/update)
router.post('/unit/list', async (req, res) => {
  try {
    const list = req.body as { unit_id?: number; unit_desc: string }[];
    if (!Array.isArray(list)) {
      return res.status(400).json({ error: 'Expected array of { unit_id?, unit_desc }' });
    }
    for (const row of list) {
      if (row.unit_id != null && row.unit_id !== 0) {
        await pool.query('UPDATE unit SET unit_desc = ? WHERE unit_id = ?', [row.unit_desc, row.unit_id]);
      } else {
        await pool.query('INSERT INTO unit (unit_desc, active) VALUES (?, 1)', [row.unit_desc]);
      }
    }
    const [rows] = await pool.query('SELECT unit_id, unit_desc FROM unit WHERE active = 1 ORDER BY unit_id');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update units' });
  }
});

// POST unit delete (soft: set active = 0)
router.post('/unit/delete', async (req, res) => {
  try {
    const { unit_id } = req.body as { unit_id: number };
    if (unit_id == null) {
      return res.status(400).json({ error: 'unit_id required' });
    }
    await pool.query('UPDATE unit SET active = 0 WHERE unit_id = ?', [unit_id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete unit' });
  }
});

// GET category list (active only)
router.get('/category/list', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT cat_id, cat_desc FROM category WHERE active = 1 ORDER BY cat_id');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// POST category list (add/update)
router.post('/category/list', async (req, res) => {
  try {
    const list = req.body as { cat_id?: number; cat_desc: string }[];
    if (!Array.isArray(list)) {
      return res.status(400).json({ error: 'Expected array of { cat_id?, cat_desc }' });
    }
    for (const row of list) {
      if (row.cat_id != null && row.cat_id !== 0) {
        await pool.query('UPDATE category SET cat_desc = ? WHERE cat_id = ?', [row.cat_desc, row.cat_id]);
      } else {
        await pool.query('INSERT INTO category (cat_desc, active) VALUES (?, 1)', [row.cat_desc]);
      }
    }
    const [rows] = await pool.query('SELECT cat_id, cat_desc FROM category WHERE active = 1 ORDER BY cat_id');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update categories' });
  }
});

// POST category delete (soft: set active = 0)
router.post('/category/delete', async (req, res) => {
  try {
    const { cat_id } = req.body as { cat_id: number };
    if (cat_id == null) {
      return res.status(400).json({ error: 'cat_id required' });
    }
    await pool.query('UPDATE category SET active = 0 WHERE cat_id = ?', [cat_id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// GET product list (with joins for Settings page, active only)
router.get('/product/list', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.product_id, p.product_index, p.product_name, c.cat_desc, c.cat_id, co.company_name, co.company_id, u.unit_id, u.unit_desc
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
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// POST product list (add/update)
router.post('/product/list', async (req, res) => {
  try {
    const list = req.body as {
      product_id?: number;
      product_index: number;
      product_name: string;
      product_cat_id: number;
      product_unit_id: number;
      product_company_id: number;
    }[];
    if (!Array.isArray(list)) {
      return res.status(400).json({ error: 'Expected array of product objects' });
    }
    for (const row of list) {
      if (row.product_id != null && row.product_id !== 0) {
        await pool.query(
          'UPDATE product SET product_index = ?, product_name = ?, product_cat_id = ?, product_unit_id = ?, product_company_id = ? WHERE product_id = ?',
          [row.product_index, row.product_name, row.product_cat_id, row.product_unit_id, row.product_company_id, row.product_id]
        );
      } else {
        await pool.query(
          'INSERT INTO product (product_index, product_name, product_cat_id, product_unit_id, product_company_id, active) VALUES (?, ?, ?, ?, ?, 1)',
          [row.product_index, row.product_name, row.product_cat_id, row.product_unit_id, row.product_company_id]
        );
      }
    }
    const [rows] = await pool.query(
      `SELECT p.product_id, p.product_index, p.product_name, c.cat_desc, c.cat_id, co.company_name, co.company_id, u.unit_id, u.unit_desc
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
    res.status(500).json({ error: 'Failed to update products' });
  }
});

// POST product delete (soft: set active = 0)
router.post('/product/delete', async (req, res) => {
  try {
    const { product_id } = req.body as { product_id: number };
    if (product_id == null) {
      return res.status(400).json({ error: 'product_id required' });
    }
    await pool.query('UPDATE product SET active = 0 WHERE product_id = ?', [product_id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

export default router;
