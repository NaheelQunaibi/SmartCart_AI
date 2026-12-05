# Docker Compose – SmartCart AI

## Prerequisites
Install Docker Desktop (or Docker Engine + Compose plugin).

## Start the stack
From the `SmartCart-AI` project root:

```bash
cp .env.example .env
# Set strong POSTGRES_PASSWORD and a long random JWT_SECRET in .env
docker compose up --build -d
```

The API is available at `http://localhost:5000`, health check at `/health`, and Swagger UI at `/api-docs`. PostgreSQL is exposed on port `5432` for local development. The database schema is mounted from `database/schema.sql` and initialized on the first empty volume.

## Stop / reset

```bash
docker compose down
# Destructive: removes the database volume and all local data
docker compose down -v
```

## Notes
- Do not use the example credentials in production.
- The SQL initialization script runs only when the named database volume is empty. To apply schema changes to an existing volume, use a migration process or recreate the development volume.
