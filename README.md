# DevPilot AI MVP Scaffold

This workspace contains the initial modular monolith scaffold for DevPilot AI.

## Included
- Monorepo workspace structure
- Next.js frontend with a basic shell
- Spring Boot backend with auth, organization, and project modules
- PostgreSQL configuration via Docker Compose
- Shared API contract types for the MVP foundation

## Getting started

### Frontend
```bash
npm install
npm run dev:web
```

### Backend
```bash
docker compose up -d postgres
mvn -q -f apps/api/pom.xml spring-boot:run
```
