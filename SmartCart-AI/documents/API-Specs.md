# SmartCart AI – REST API Specification

Base URL: `http://localhost:5000/api/v1` (legacy-compatible `/api` prefix is also enabled). All request and response bodies use JSON. Protected routes require `Authorization: Bearer <JWT>`.

## Authentication
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/register` | Public | Register a CUSTOMER account |
| POST | `/login` | Public | Verify credentials and return JWT |
| GET | `/me` | Authenticated | Return current account |

## Catalog
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/products?search=&categoryId=&page=&limit=` | Public | Browse/search active products |
| GET | `/products/:id` | Public | Product details |
| GET | `/categories` | Public | List categories |
| POST | `/products/:id/reviews` | CUSTOMER | Add a product review |

## Customer shopping
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/cart` | CUSTOMER | View own cart |
| POST | `/cart/items` | CUSTOMER | Add `{ productId, quantity }` |
| PATCH | `/cart/items/:id` | CUSTOMER | Update `{ quantity }` |
| DELETE | `/cart/items/:id` | CUSTOMER | Remove cart item |
| POST | `/orders` | CUSTOMER | Checkout using `{ shipmentAddress }` |
| GET | `/orders` | CUSTOMER | List own orders |
| GET | `/orders/:id` | CUSTOMER | View/track own order |
| GET | `/recommendations` | CUSTOMER | Get product suggestions |
| POST | `/chat` | CUSTOMER | Ask product/support question using `{ message }` |

## Admin
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/admin/products` | ADMIN | Create product |
| PUT/PATCH | `/admin/products/:id` | ADMIN | Update product |
| DELETE | `/admin/products/:id` | ADMIN | Delete product |
| GET/POST | `/admin/categories` | ADMIN | List/create categories |
| PUT/DELETE | `/admin/categories/:id` | ADMIN | Update/delete category |
| GET | `/admin/orders` | ADMIN | List all orders |
| PUT | `/admin/orders/:id` | ADMIN | Update `{ status }` |
| PATCH | `/admin/orders/:id/status` | ADMIN | Update `{ status }` |
| GET | `/admin/reports` | ADMIN | Sales/order summary |

## Security and business rules
- Passwords are stored as bcrypt hashes, never plain text.
- JWT is signed using `JWT_SECRET`; do not use the development example in production.
- Missing, invalid, or expired tokens return HTTP 401.
- A valid user with the wrong role receives HTTP 403.
- Customers can only access orders whose `user_id` matches their authenticated account.
- Checkout rejects empty carts and quantities exceeding available stock. Order creation, stock decrement, and cart clearing run in a database transaction.
- New orders start as `PENDING`; valid transitions are `PENDING → SHIPPED → DELIVERED`.

Swagger UI: `/api-docs`; OpenAPI JSON: `/openapi.json`. A Postman collection is available in `postman/SmartCart-AI.postman_collection.json`.
