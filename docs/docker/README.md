# Docker and environment security - SmartCart AI

## What runs
| Service | Image | Port on your machine |
|---|---|---|
| `db` | `postgres:16-alpine` (schema loaded from `database/schema.sql` on first start) | 127.0.0.1:5432 |
| `backend` | built from the root `Dockerfile` (Node 22, Express API) | 5000 |
| `frontend` | built from `frontend/Dockerfile` (React build served by nginx) | 3000 |

## Run
```bash
cp .env.example .env        # then edit .env: set POSTGRES_PASSWORD and JWT_SECRET
docker compose up --build -d
```
Open `http://localhost:3000` (web), `http://localhost:5000/health` and `http://localhost:5000/api-docs` (API).
Compose refuses to start if `POSTGRES_PASSWORD` or `JWT_SECRET` is missing, so no secret has a default in the repository.

Stop: `docker compose down` (add `-v` to also delete the database data).

## Why multi-stage builds
Each Dockerfile has two stages. The first stage ("workshop") installs/builds with all tools. The second stage ("box") copies only the finished result.
- **Backend:** stage 1 installs production dependencies only (`npm ci --omit=dev`); stage 2 contains `node_modules`, `src` and the OpenAPI file, and runs as the non-root `node` user.
- **Frontend:** stage 1 runs `npm run build`; stage 2 is nginx (unprivileged, port 8080) with only the generated `dist/` files. Node and the source code are not in the final image.
- Benefits: smaller images, smaller attack surface, nothing from development is shipped.

## nginx and React Router
`frontend/nginx.conf` returns `index.html` for unknown paths (`try_files ... /index.html`). Without it, refreshing `/cart` would show "404", because only React Router knows that route. Hashed files under `/assets/` are cached for a year; security headers are added.

## Environment variables and secrets
| Variable | Used by | Secret? | Where it is set |
|---|---|---|---|
| `POSTGRES_PASSWORD` | db, backend | yes | `.env` locally, platform settings in the cloud |
| `JWT_SECRET` | backend | yes | same |
| `DATABASE_URL` (cloud) | backend | yes | platform settings |
| `CORS_ORIGIN` | backend | no | exact frontend address |
| `VITE_API_URL` | frontend | **no (public)** | build argument |

Rules followed:
- `.env` is listed in `.gitignore` and `.dockerignore`; only `.env.example` (placeholders) is committed.
- No password or key is written in code, Dockerfiles or `docker-compose.yml`.
- `VITE_*` values are baked into the JavaScript at build time and are visible in the browser. They must never contain secrets (only the public API address).
- In the cloud the same variables are entered in the hosting platform's Environment Variables page, not in files.
- Generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

## Check list before the demo
- [ ] `docker compose up --build -d` finishes; `docker compose ps` shows all three services healthy.
- [ ] `http://localhost:3000/cart` after a browser refresh still shows the app (not a 404).
- [ ] `git ls-files | grep "^.env$"` prints nothing.
- [ ] After changing `VITE_API_URL`, rebuild the frontend: `docker compose build frontend`.

## Troubleshooting
- Password with special characters breaks the database URL: use letters and digits only.
- Browser says "CORS": `CORS_ORIGIN` must equal the address in the browser bar exactly (no trailing slash).
- Schema changes are not applied to an existing database volume: run `docker compose down -v` in development.
