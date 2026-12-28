# SmartCart AI – Phase 3

## 🚀 [OPEN SMARTCART AI — LIVE DEMO](https://smartcart-haya-demo.onrender.com)

- [Swagger API Documentation](https://smartcart-haya-demo-api.onrender.com/api-docs)
- Independent demo deployment with 12 sample products and simulated payment.
SmartCart AI is a web-based e-commerce platform. This repository contains the existing PostgreSQL schema and frontend placeholders, plus the Phase 3 backend/API and DevOps implementation.

## Stack
- Node.js 20+ / Express.js
- PostgreSQL
- JWT authentication and role-based access control (CUSTOMER / ADMIN)
- Repository Pattern + Strategy Pattern
- Jest + Supertest integration tests
- Docker Compose, Swagger UI, Postman collection, GitHub Actions

## Run locally
1. Install PostgreSQL and initialize `database/schema.sql`, or use Docker Compose.
2. Copy `.env.example` to `.env` and set strong database credentials and `JWT_SECRET`.
3. From this directory run `docker compose up --build -d`.
4. API: `http://localhost:5000/api/v1`; Swagger: `http://localhost:5000/api-docs`.

For full instructions see `docs/docker/README.md`, `docs/design-patterns.md`, `docs/testing/Integration-Tests-Report.md`, and `docs/JIRA-BOARD.md`.
