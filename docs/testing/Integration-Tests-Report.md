# Integration Testing Report – SmartCart AI

## Scope
Tests exercise the HTTP API and its interaction with PostgreSQL. The suite covers health, registration, login/JWT issuance, protected-route rejection, role-based access control, product listing, and the customer cart endpoint. When test-admin credentials are configured, it also runs product Create → Read → Update → Delete.

## Test environment
- Node.js 20+
- PostgreSQL initialized with `database/schema.sql`
- Backend environment configured from `backend/.env.example`
- Test framework: Jest + Supertest

## Run

```bash
cd backend
npm install
npm test
```

Set `TEST_ADMIN_EMAIL` and `TEST_ADMIN_PASSWORD` in the environment to enable the admin CRUD lifecycle test. Create that admin using `npm run db:seed-admin` after setting `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

## Expected security behavior
- Missing/invalid JWT: HTTP 401.
- Authenticated CUSTOMER calling an ADMIN endpoint: HTTP 403.
- A customer can only read orders filtered by their authenticated user ID.

## Evidence to attach after execution
Add screenshots of the successful Jest run and Docker containers to the submission package. Do not mark tests as passed until they have been run against the configured database.
