# SmartCart AI — Student 1 handoff
Database & persistence + unit testing | Phase 3

## Quick start (Windows PowerShell)
Use Node.js 22 LTS (Prisma 6.19 pinned for CommonJS compatibility); MySQL 8. Open this folder in VS Code. In MySQL Workbench, connect to your local server and run `CREATE DATABASE IF NOT EXISTS smartcart_ai CHARACTER SET utf8mb4;`.

```powershell
npm.cmd install
Copy-Item .env.example .env
```
Edit `.env` with your actual MySQL password (URL-encode special characters). Do not upload it. Then:
```powershell
npm.cmd run db:validate
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd test
npm.cmd run test:coverage
npm.cmd run db:studio
```
The migration is for a new empty database. Do not reset or overwrite a shared database. Demo accounts: admin@smartcart.test and customer@smartcart.test; password DemoOnly!2026 (development only). Hashing uses bcrypt. Seed creates 2 users, their role profiles, one cart, 2 categories and 3 products; rerunning sequentially avoids duplicate demo records.

## Schema decisions / Phase 2 traceability
Based on ERD p15 and relational schema pp16–17. All 12 physical table names preserved. Customer and admin IDs are shared PK/FKs to Users; chose customer_id and admin_id from relational table. Included description, image_url, create_date on Products, payment_date, ship_date, and review create_date from ERD even though abbreviated relational tables omit them. Used password_hash from relational schema, role values CUSTOMER/ADMIN from API section, order status values Pending/Shipped/Delivered from BR-06/07. Chose MySQL data types, nullable image_url and transaction_id, decimal(12,2) for money, and unique cart/product pair to support insert/update behavior on p18. Other required fields non-null. Payments and Shipments modeled as multiple records per order per ERD. User/cart and cart/item cascade; user/profile cascade; historical order/product references restrict deletion. Use is_active=false for products with history. Review rating range and stock rules should be enforced in service/API; schema alone does not enforce all business rules.

## Student 2 integration
Import `const db = require('./src/db')` from root files (adjust relative path). Prisma delegates: user, customer, admin, category, product, cart, cartItem, order, orderItem, payment, shipment, review. Scalar fields match SQL names. Relations are defined in schema.prisma. Registration should create User and Customer together, hash passwords with bcrypt and never return password_hash. Use `src/services.js` helpers for cart totals, stock validation, order transitions and order ownership. Checkout must re-read and atomically decrement stock, create Order/OrderItem/Payment and clear CartItem within a transaction; use conditional stock updates to avoid overselling. Real payment processing, authorization middleware and full checkout transaction are Student 2 integration work, not implemented here. Student 4 should use same MySQL schema and DATABASE_URL in Docker.

## Unit tests
Jest tests cover BR-04 empty cart, BR-05 stock and quantities, BR-06 initial status, BR-07 transition sequence, BR-09 ownership, exact cart totals and mocked Prisma cart reads. Tests do not need a database. Integration tests against actual MySQL/API belong to the integration owner. Run commands above and capture real output for submission.

## GitHub/Jira
Use a feature branch named after your real Jira ticket, e.g. feature/PROJ-15-database (example only). Upload extracted files including hidden .gitignore and .env.example, not node_modules or .env. Open a pull request; obtain peer review before merging. Do not commit directly to main. Move Jira ticket to Code Review after uploading; mark Done only after verification and approval.

## Verification status
SQL migration and Prisma schema authored together; actual MySQL migration, seed and Prisma validation require installed dependencies and running MySQL. No successful database execution is claimed. See TEST-STATUS.txt for local verification.
