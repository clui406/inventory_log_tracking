# proj

Product inventory and stock tracking — **Settings**, **Print Form**, and **Product Entry** pages. Built with React, Tailwind CSS, Express, and MySQL, runnable with Docker.

## How to run

### With Docker (recommended)

1. Install [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/).
2. In the project root run:
   ```bash
   docker compose up --build
   ```
3. Open **http://localhost:3000** for the app (single container: API + built React UI).
4. Open **http://localhost:8080** for phpMyAdmin (MySQL user: `root`, password: `rootpassword`; database: `inventory`).

If the database already existed before the "active" column was added (e.g. existing Docker volume), run the migration once: in phpMyAdmin or `mysql -u root -p inventory < migration-add-active.sql`.

### Copy the stack to another computer (image + compose)

**Why builds fail with only a few files:** `docker compose up --build` runs the **Dockerfile**, which needs the full **`backend/`** and **`frontend/`** folders. If you only copy `Dockerfile`, `docker-compose.yml`, and a `.tar`, the `COPY backend/...` and `COPY frontend/...` steps will fail. Use one of the two flows below.

#### A) Pre-built image only (Mac / another PC — no full repo)

Copy these into one folder:

- `proj-inventory-app.tar`
- `docker-compose.image.yml`
- `init.sql`

On the other computer:

```bash
docker load -i proj-inventory-app.tar
docker compose -f docker-compose.image.yml up -d
```

Do **not** use `--build**; the image is already built. App: **http://localhost:3000**, phpMyAdmin: **http://localhost:8080**.

#### B) Rebuild on the other machine (full source)

Copy the **entire project** (including `backend/`, `frontend/`, `Dockerfile`, `docker-compose.yml`, `init.sql`). Then:

```bash
docker compose up -d --build
```

1. **On this machine**, build and save the app image (name is `proj-inventory:latest`):
   ```bash
   docker compose build app
   docker save proj-inventory:latest -o proj-inventory-app.tar
   ```
2. For flow **A**, copy the three files above. For flow **B**, copy the whole repo (without `node_modules` is fine).
3. If the other machine builds from source, it needs internet for base images (`mysql`, `phpmyadmin`, Node/Bun build stages).

### With Bun (from project root)

1. Start MySQL if needed (e.g. `docker compose up -d mysql phpmyadmin`).
2. Install and run both apps:
   ```bash
   bun install
   bun run dev
   ```
3. Backend: **http://localhost:5188** · Frontend (Vite): **http://localhost:5173** (proxies `/apis` to the backend).

If the frontend fails with a Vite/crypto error under Bun, run the frontend with Node instead: `cd frontend && npm install && npm run dev` (in a second terminal, with the backend already running).

### Local development (without Docker app container)

1. Start MySQL (e.g. only the DB with Docker: `docker compose up -d mysql phpmyadmin`).
2. Backend: `cd backend && npm install && npm run dev` (default port **5188**).
3. Frontend: `cd frontend && npm install && npm run dev` (Vite on **5173**, proxies `/apis` to **5188**).
4. Open **http://localhost:5173** for the app.

Set env for backend if needed: `MYSQL_HOST=localhost`, `MYSQL_USER=app`, `MYSQL_PASSWORD=apppassword`, `MYSQL_DATABASE=inventory`.

## License

Add license information if applicable.

---

[Your Role]
You are a professional senior fullstack web developer

[Prupose of this project]
I need to create a typescript based mini project that for tracking the product quantity and the stock.
Help me to write a prompt follow the following things for Claude to run it:

[Tech Stacks]
This is a web-app project, frontend need to use react.js with tailwind.css. Backend need to use express.js. Database need to use phpmyadmin. Also Need to use docker to run the whole project in local.

[Background]
I need to create a project that for tracking product inventory. There are 3 pages: Settings Page, Product Print Form page, Product Entry Page.
Settings page has 4 expandable tabs inside: Product Setting, Unit Setting, Category Setting, Company Setting. 

[Website structure]
1. Setting Page:
1.1. Company setting is for adding different company name for product. Field(s) showing in the web page: Company[text field]. there is a add button at the bottom of this tab for adding more than one company. For corresponding database field, please read [Data Structure] - company table.
1.2. Unit Setting is for matching the unit of the product. Field(s) showing in the web page: Unit[text field]. there is a add button at the bottom of this tab for adding more than one unit. For corresponding database field, please read [Data Structure] - unit table.
1.3. Category Setting is for adding a category to each products. Field(s) showing in the web age: Category[text field]. There is a add button at the bottom of this tab for adding more than one unit. For corresponding database field, please read [Data Structure] - category table.
1.4. Product Setting is for Showing the data in Product Print Form page and Product Entry Page. Field(s) showing in the web page: Index[dropdown number list, all product in this page will sort by this index], Product Name[text field], Category[Dropdown menu, the data is come from category setting], Unit[Dropdown menu, the data is come from Unit setting], Company[Dropdown menu, the data is come from company setting]. For corresponding database field, please read [Data Structure] - product table.

2. Product Print Form Page
This page is for generate a product inventory list for printing out and let the staff fill in the Storage and Quanitiy.
There are 5 fields showing in this page: ID[Display only - getting from Product Setting - product_id], Product Name[Display only - getting from Product Setting - product_name], Category[Display only, the data is come from category setting], Unit[Display only, the data is come from Unit setting], Company[Display only, the data is come from company setting], Current Storage[Display Only, text field], Order Quantity[Display Only, text field]. If Product setting has 500 products, then this page will have the same total of product with same product name. For corresponding database field, please read [Data Structure].

3. Product Entry Page
This page is for the staff to based on the printed and filled product inventory list and enter the list to database.
There are 5 fields showing in this page: Date(Input the date of this batch - format = DD/MM/YYYY), ID[Display only - getting from Product Setting - product_id], Product Name[Display only - getting from Product Setting - product_name], Category[Display only, the data is come from category setting], Unit[Display only, the data is come from Unit setting], Company[Display only, the data is come from company setting], Current Storage[Number field(up to 10 digits)], Order Quantity[Number field(up to 10 digits)]. And there is a hidden field - Batch ID, random generate in frontend code by 15 lengths random string. If Product setting has 500 products, then this page will have the same total of product with same product name. For corresponding database field, please read [Data Structure].

[Data Structure]
product table:
product_id(primary key, init(10), not null, auto_increasement)
product_index(init(10), not null)
product_name(varchar2(500), not null)
product_cat_id(init(10), not null)
product_unit_id(init(10), not null)
product_company_id(init(10), not null)

company table:
company_id(primary key, init(10), not null, auto_increasement, map with company table - product_company_id)
company_name(varchar2(500), not null)

unit table:
unit_id(primary key, init(10), not null, auto_increasement, map with product table - product_unit_id)
unit_desc(varchar2(500), not null)

category table:
cat_id(primary key, init(10), not null, auto_increasement, map with product table - product_cat_id)
cat_desc(varchar2(500), not null)

inventory table:
inven_id(primary key, init(10), not null, auto_increasement)
inven_product_id(init(10), not null, map with product table - product_id)
inven_storage(init(10), not null)
inven_order_quantity(init(10), not null)
inven_date(date, not null)
inven_batch_id(varchar2(15), not null)

[API Calls]
1. Setting Page:
1.1 (GET)/apis/setting/company/list, get the full company list from company table and geneate the list to Setting Page - Company Setting tab.
1.1.1 SQL: SELECT company_id, company_name FROM company
1.2 (POST)/apis/setting/company/list, update the list on company setting if user add more companies in the company setting or changed some of the companies name.
1.3 (GET)/apis/setting/unit/list, get the full unit list from unit table and geneate the list to Setting Page - Unit Setting tab.
1.3.1 SQL: SELECT unit_id, unit_desc FROM unit
1.4 (POST)/apis/setting/unit/list, update the list on unit setting if user add more units in the unit setting or changed some of the units description.
1.5 (GET)/apis/setting/category/list, get the full unit list from category table and geneate the list to Setting Page - Category Setting tab.
1.5.1 SQL: SELECT cat_id, cat_desc FROM category
1.6 (POST)/apis/setting/category/list, update the list on category setting if user add more categories in the category setting or changed some of the categories description.
1.7 (GET)/apis/setting/product/list, get the full product list from product table and geneate the list to Setting Page - Product Setting tab.
1.5.1 SQL: SELECT p.product_id, p.product_index, p.product_name, c.cat_desc, c.cat_id, co.company_name, co.company_id, u.unit_id, u.unit_desc FROM product p JOIN company co ON co.company_id = p.product_company_id JOIN unit u ON u.unit_id = product_unit_id JOIN category c ON c.cat_id = product_cat_id
1.6 (POST)/apis/setting/product/list, update the list on product setting if user add more products in the product setting or changed unit/company/category.

2. Product Print Form Page
2.1 (GET)/apis/print/product/list, get the product list from product table and geneate the list to Product Print Form Page.
2.1.1 SQL: SELECT p.product_id, p.product_index, p.product_name, c.cat_desc, co.company_name, u.unit_desc FROM product p JOIN company co ON co.company_id = p.product_company_id JOIN unit u ON u.unit_id = product_unit_id JOIN category c ON c.cat_id = product_cat_id

3. Product Entry Page
3.1 (GET)/apis/inventory/product/list, get the product list from product table and geneate the list to Product Entry Page.
3.1.1 SQL: SELECT p.product_id, p.product_index, p.product_name, c.cat_desc, co.company_name, u.unit_desc FROM product p JOIN company co ON co.company_id = p.product_company_id JOIN unit u ON u.unit_id = product_unit_id JOIN category c ON c.cat_id = product_cat_id
3.2 (POST)/apis/inventory/product/list, insert the last batch of products to inventory
3.2.1 INSERT inventory (inven_id, inven_product_id, inven_storage, inven_order_quantity, inven_date, inven_batch_id) VALUES (-1, ##get from frontend ID field##, ##get from frontend Current Storage field##, ##get from frontend Order Quantity field##, ##get from frontend Batch ID)