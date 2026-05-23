/** Products stay listed even when linked company/unit/category are soft-deleted (active = 0). */
export const PRODUCT_LIST_FROM = `
  FROM product p
  LEFT JOIN company co ON co.company_id = p.product_company_id
  LEFT JOIN unit u ON u.unit_id = p.product_unit_id
  LEFT JOIN category c ON c.cat_id = p.product_cat_id
  WHERE p.active = 1
`;

export const PRODUCT_LIST_ORDER = 'ORDER BY p.product_index, p.product_id';

export const PRODUCT_LIST_SETTINGS_SELECT = `
  SELECT p.product_id, p.product_index, p.product_name,
         c.cat_desc, c.cat_id,
         co.company_name, co.company_id,
         u.unit_id, u.unit_desc
  ${PRODUCT_LIST_FROM}
  ${PRODUCT_LIST_ORDER}
`;

export const PRODUCT_LIST_DISPLAY_SELECT = `
  SELECT p.product_id, p.product_index, p.product_name,
         c.cat_desc, co.company_name, u.unit_desc
  ${PRODUCT_LIST_FROM}
  ${PRODUCT_LIST_ORDER}
`;
