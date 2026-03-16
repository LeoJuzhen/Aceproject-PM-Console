# Local Startup Checklist

## 1. Prerequisites

Install these locally before attempting startup:

- Node.js 20+
- npm 10+
- Git
- PostgreSQL 15+ (only required for Prisma mode)

## 2. Backend setup

### Demo mode (fastest)

1. Open terminal in `backend`
2. Copy `backend/.env.example` to `backend/.env`
3. Set `PERSISTENCE_DRIVER="in-memory"`
4. Run `npm install`
5. Run `npm run start:dev`

Expected result:

- Nest backend starts on `http://localhost:3000`
- No database is required
- APIs return seeded demo data

### Prisma mode

1. Open terminal in `backend`
2. Copy `backend/.env.example` to `backend/.env`
3. Set `PERSISTENCE_DRIVER="prisma"`
4. Set a valid `DATABASE_URL`
5. Run `npm install`
6. Run `npm run prisma:generate`
7. Run `npm run prisma:migrate`
8. Run `npm run prisma:seed`
9. Run `npm run start:dev`

Expected result:

- Nest backend starts on `http://localhost:3000`
- Prisma connects successfully to PostgreSQL
- Repository binding switches from in-memory to Prisma
- Seeded records are available in database-backed endpoints

## 3. Frontend setup

1. Open terminal in `frontend`
2. Run `npm install`
3. Run `npm run dev`

Expected result:

- Frontend starts on `http://localhost:5173`
- Frontend talks to backend at `http://localhost:3000`

## 4. Recommended verification order

### Backend smoke checks

Check these endpoints after login/backend startup:

- `POST /auth/login`
- `GET /projects`
- `GET /projects/project_seed_1/wbs`
- `GET /projects/project_seed_1/gantt`
- `GET /projects/project_seed_1/reports/health`
- `GET /projects/project_seed_1/milestones`
- `GET /projects/project_seed_1/activity-logs`

### Frontend smoke flow

Use the seeded credentials in demo mode and Prisma mode:

- email: `admin@company.com`
- password: `Password123!`

Then verify:

1. Login succeeds
2. Dashboard loads
3. Project list renders
4. WBS page shows seeded tasks
5. Gantt page shows seeded rows
6. Gantt task edit can save
7. Dependency panel can add/remove dependency
8. Milestone page can create milestone
9. Settings page can save schedule mode
10. Calendar page can save working days

## 5. Common issues

### `DATABASE_URL` invalid

- Prisma commands fail
- Fix the connection string in `backend/.env`

### `PERSISTENCE_DRIVER=prisma` but DB not ready

- Backend may fail during Prisma access
- Switch back to `in-memory` first to validate app wiring

### Frontend loads but API calls fail

- Ensure backend is running on port `3000`
- Ensure no local firewall or port conflict

### Login works but project pages are empty in Prisma mode

- Run `npm run prisma:seed`
- Confirm seeded project id is `project_seed_1`

## 6. Suggested first successful run

Use this order for the first local success path:

1. Start backend in `in-memory`
2. Start frontend
3. Verify full UI flow
4. Switch backend to `prisma`
5. Run Prisma migration
6. Run Prisma seed
7. Re-verify core flows
