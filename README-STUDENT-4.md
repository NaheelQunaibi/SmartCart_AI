# Student 4 – DevOps + Integration Tests + Agile Workflow

This is a path-preserving overlay for the SmartCart-AI project. It must be extracted into the same project root AFTER applying Student 2's backend files. It contains Docker Compose, integration tests, GitHub Actions and DevOps/Jira documentation.

## Prerequisites
- Docker Desktop running (Docker Compose v2)
- Git and a GitHub repository
- Student 2 backend source already merged into `backend/src`

## Run the full stack
1. Copy the root `.env.example` to `.env`. Set a strong `JWT_SECRET` and database password.
2. From the folder containing `docker-compose.yml`, run: `docker compose up --build -d`
3. Check containers: `docker compose ps`
4. View logs: `docker compose logs -f backend`
5. Health check: open `http://localhost:5000/health`
6. Swagger: `http://localhost:5000/api-docs`
7. Stop: `docker compose down` (keeps DB volume); to delete DB data too: `docker compose down -v`.

## Run integration tests
Tests use the PostgreSQL service and create/delete temporary test records. Start the stack first, then from `backend/` run `npm install` and `npm test`. Run against a dedicated test database, not production data.

## GitHub upload
From the project root:
`git init` (only if not already a Git repo)
`git add .`
`git commit -m "Complete Phase 3 API and DevOps implementation"`
`git branch -M main`
`git remote add origin https://github.com/USERNAME/REPOSITORY.git`
`git push -u origin main`
Replace USERNAME/REPOSITORY with your real GitHub repository. If remote already exists, use `git remote set-url origin ...`.

Then GitHub → Settings → Branches (or Rules → Rulesets) → protect `main`: require pull requests, require status checks after the workflow has run, and block force pushes/deletions.

## Jira evidence
Create a Scrum/Kanban board with columns To Do → In Progress → Code Review → Done. Create tickets for Docker DB, Compose backend, Integration tests (login/JWT, CRUD, 401/403), documentation and evidence. Add Story Points and move completed tickets to Done. The exact board must be created in your Jira account; the included file is the setup guide, not a live Jira board.

## Included deliverables
- Docker Compose with PostgreSQL and backend services
- Dockerfile and ignore file
- Jest/Supertest integration test suite
- GitHub Actions workflow
- Docker, integration-test, Jira and branch-protection documentation

Note: GitHub branch protection and Jira board settings are account-side actions; screenshots must be captured from your actual accounts.
