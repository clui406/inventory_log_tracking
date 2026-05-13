-- Product Inventory DB Schema
-- Uses inventory database (created by MYSQL_DATABASE)

CREATE TABLE IF NOT EXISTS company (
  company_id INT(10) NOT NULL AUTO_INCREMENT,
  company_name VARCHAR(500) NOT NULL,
  active INT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (company_id)
);

CREATE TABLE IF NOT EXISTS unit (
  unit_id INT(10) NOT NULL AUTO_INCREMENT,
  unit_desc VARCHAR(500) NOT NULL,
  active INT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (unit_id)
);

CREATE TABLE IF NOT EXISTS category (
  cat_id INT(10) NOT NULL AUTO_INCREMENT,
  cat_desc VARCHAR(500) NOT NULL,
  active INT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (cat_id)
);

CREATE TABLE IF NOT EXISTS product (
  product_id INT(10) NOT NULL AUTO_INCREMENT,
  product_index INT(10) NOT NULL,
  product_name VARCHAR(500) NOT NULL,
  product_cat_id INT(10) NOT NULL,
  product_unit_id INT(10) NOT NULL,
  product_company_id INT(10) NOT NULL,
  active INT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (product_id),
  FOREIGN KEY (product_cat_id) REFERENCES category(cat_id),
  FOREIGN KEY (product_unit_id) REFERENCES unit(unit_id),
  FOREIGN KEY (product_company_id) REFERENCES company(company_id)
);

CREATE TABLE IF NOT EXISTS inventory (
  inven_id INT(10) NOT NULL AUTO_INCREMENT,
  inven_product_id INT(10) NOT NULL,
  inven_storage INT(10) NOT NULL,
  inven_order_quantity INT(10) NOT NULL,
  inven_date DATE NOT NULL,
  inven_batch_id VARCHAR(15) NOT NULL,
  PRIMARY KEY (inven_id),
  FOREIGN KEY (inven_product_id) REFERENCES product(product_id)
);
