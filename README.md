# DevPilot AI — Monolithic Workspace

This repository is structured as a monolithic workspace containing both the React frontend and Spring Boot backend in root-level directories.

## Project Structure
- **/frontend**: React + Vite + TanStack Start TypeScript web application.
- **/backend**: Spring Boot Java backend application.
- **/shared-types**: Shared TypeScript type definitions for frontend-backend contract integration.

## Getting Started

### Prerequisites
- Node.js (with npm)
- Java 21 JDK
- Maven (installed and added to PATH)
- Docker (for PostgreSQL database)

### Initial Setup
Install the dependencies for all workspace packages:
```bash
npm install
```

### Running the Services

1. **Start the Database**:
   ```bash
   npm run db:up
   ```

2. **Start Frontend & Backend Concurrently**:
   ```bash
   npm run dev
   ```
   *Note: This starts the Vite dev server and Spring Boot API backend in a single terminal session.*

### Individual Commands
If you want to run or build components individually:

- **Frontend**:
  - Run dev server: `npm run dev:frontend`
  - Build: `npm run build:frontend`
- **Backend**:
  - Run server: `npm run dev:backend`
  - Build JAR: `npm run build:backend`
- **Database**:
  - Start container: `npm run db:up`
  - Stop container: `npm run db:down`
  - Stream logs: `npm run db:logs`
