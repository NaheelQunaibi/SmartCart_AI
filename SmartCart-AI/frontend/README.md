# SmartCart AI – Frontend

React + Vite + React Router + TanStack Query + axios.

## Run
1. Start the backend (`docker compose up --build -d` from the project root) — API on http://localhost:5000
2. `cd frontend && cp .env.example .env && npm install && npm run dev`
3. Open http://localhost:3000

> Backend `CORS_ORIGIN` must allow http://localhost:3000 (it is `*` in docker-compose by default).

## Structure
- `src/api/client.js` – axios instance (base URL from env, JWT interceptor, 401 handling)
- `src/api/index.js` – one function per API endpoint
- `src/context/AuthContext.jsx` – login/logout + user role
- `src/components/ProtectedRoute.jsx` – role-based route guard
- `src/components/States.jsx` – Loader / ErrorBox / Empty
- `src/pages/` – Login, Register, Products, ProductDetails, Cart, Checkout, MyOrders, Chatbot; `src/pages/admin/` – AdminProducts, AdminProductForm, AdminOrders, AdminReports

Full page-to-endpoint map and state handling: `../docs/frontend/README.md`.
