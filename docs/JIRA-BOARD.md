# Jira Agile Board Setup

Create a Jira Scrum/Kanban project named **SmartCart AI – Phase 3** and use these columns:

1. To Do
2. In Progress
3. Code Review
4. Done

## Suggested epics and tickets
- **Backend & Authentication:** Express skeleton; customer registration; JWT login; authentication middleware; CUSTOMER/ADMIN RBAC.
- **REST API:** Product CRUD; category CRUD; cart endpoints; checkout/order endpoints; admin order management; sales reports; Swagger; Postman.
- **Design Patterns:** Repository Pattern; Strategy Pattern; pattern documentation.
- **DevOps:** PostgreSQL Docker service; backend Dockerfile; Docker Compose; environment variables.
- **Integration Testing:** login/JWT; 401/403; product CRUD lifecycle; cart and order flow; test report.

Use Story Points on each ticket. Suggested branch convention: `feature/PROJ-XX-short-description`, `bugfix/PROJ-XX-short-description`. Move a ticket to Code Review when a pull request is opened and to Done only after review and verification.

This file is a setup guide; it does not create or configure a Jira cloud project automatically.
