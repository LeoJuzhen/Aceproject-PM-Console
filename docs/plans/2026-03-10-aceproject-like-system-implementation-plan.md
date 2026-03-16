# AceProject-Like System Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a React + independent backend internal project management web system with project-scoped permissions, full WBS, advanced Gantt interactions, switchable scheduling modes, team work calendar rules, and resource planning.

**Architecture:** Use a monorepo with separate `frontend` and `backend` applications. Build the backend first around a clear domain model and scheduling boundaries, then integrate the frontend admin shell, WBS management, Gantt interactions, and resource views incrementally. Prefer TDD for domain-heavy logic such as permissions, WBS hierarchy, dependency validation, schedule recalculation, and resource allocation summaries.

**Tech Stack:** React, Vite, TypeScript, Ant Design, TanStack Query, Zustand, NestJS, Prisma, PostgreSQL, Redis, BullMQ, Jest, Vitest, Playwright.

---

### Task 1: Create repository skeleton

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/tsconfig.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/src/main.tsx`
- Create: `frontend/src/App.tsx`
- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/src/main.ts`
- Create: `backend/src/app.module.ts`
- Create: `README.md`

**Step 1: Write the failing check**

Define a root-level startup expectation in `README.md` listing both apps and expected commands. The failure condition is that neither app exists yet.

**Step 2: Verify missing structure**

Run: `Get-ChildItem frontend, backend`
Expected: failure indicating directories do not exist

**Step 3: Create minimal app shells**

- Add minimal `frontend` Vite app shell
- Add minimal `backend` NestJS app shell
- Keep only the minimum files required to boot each side

**Step 4: Verify basic structure exists**

Run: `Get-ChildItem frontend; Get-ChildItem backend`
Expected: both directories exist with basic startup files

**Step 5: Commit**

```bash
git add README.md frontend backend
git commit -m "chore: initialize frontend and backend app shells"
```

### Task 2: Define database schema and migration baseline

**Files:**
- Create: `backend/prisma/schema.prisma`
- Create: `backend/prisma/migrations/...`
- Create: `backend/src/database/prisma.service.ts`
- Create: `backend/src/database/database.module.ts`
- Test: `backend/test/database/schema.smoke.spec.ts`

**Step 1: Write the failing test**

Create `backend/test/database/schema.smoke.spec.ts` to assert the Prisma schema includes core models for users, projects, memberships, tasks, dependencies, calendar, and settings.

**Step 2: Run test to verify it fails**

Run: `npm test -- schema.smoke.spec.ts`
Expected: FAIL because database files are missing

**Step 3: Write minimal implementation**

Implement a Prisma schema containing at least:
- `User`
- `Project`
- `ProjectMember`
- `ProjectSetting`
- `ProjectCalendar`
- `CalendarHoliday`
- `Task`
- `TaskAssignee`
- `TaskDependency`
- `Milestone`
- `TaskActivityLog`

Use enums for:
- task type
- task status
- task priority
- dependency type
- project role
- project schedule mode

**Step 4: Run test to verify it passes**

Run: `npm test -- schema.smoke.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/prisma backend/src/database backend/test/database
git commit -m "feat: add core prisma schema and database module"
```

### Task 3: Add authentication and current-user flow

**Files:**
- Create: `backend/src/auth/auth.module.ts`
- Create: `backend/src/auth/auth.controller.ts`
- Create: `backend/src/auth/auth.service.ts`
- Create: `backend/src/auth/jwt.strategy.ts`
- Create: `backend/src/auth/dto/login.dto.ts`
- Create: `backend/src/users/users.module.ts`
- Create: `backend/src/users/users.service.ts`
- Test: `backend/test/auth/auth.controller.spec.ts`
- Create: `frontend/src/features/auth/login-page.tsx`
- Create: `frontend/src/features/auth/auth-api.ts`
- Create: `frontend/src/features/auth/use-auth-store.ts`

**Step 1: Write the failing backend test**

In `backend/test/auth/auth.controller.spec.ts`, assert login returns a signed token and current-user payload for a valid seeded user.

**Step 2: Run test to verify it fails**

Run: `npm test -- auth.controller.spec.ts`
Expected: FAIL because auth module does not exist

**Step 3: Write minimal implementation**

- Add login endpoint
- Add JWT signing
- Add current-user lookup
- Add seed-friendly user lookup service
- Build frontend login form and store token locally

**Step 4: Run targeted tests**

Run: `npm test -- auth.controller.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/auth backend/src/users backend/test/auth frontend/src/features/auth
git commit -m "feat: add authentication flow"
```

### Task 4: Implement project CRUD and membership boundaries

**Files:**
- Create: `backend/src/projects/projects.module.ts`
- Create: `backend/src/projects/projects.controller.ts`
- Create: `backend/src/projects/projects.service.ts`
- Create: `backend/src/projects/dto/create-project.dto.ts`
- Create: `backend/src/projects/dto/update-project.dto.ts`
- Create: `backend/src/project-members/project-members.module.ts`
- Create: `backend/src/project-members/project-members.service.ts`
- Create: `backend/src/project-members/project-members.controller.ts`
- Create: `backend/src/common/guards/project-scope.guard.ts`
- Test: `backend/test/projects/projects.controller.spec.ts`
- Create: `frontend/src/features/projects/project-list-page.tsx`
- Create: `frontend/src/features/projects/project-detail-page.tsx`

**Step 1: Write the failing test**

Create `backend/test/projects/projects.controller.spec.ts` covering:
- list only assigned projects for normal users
- create project for admin user
- add member with project role

**Step 2: Run test to verify it fails**

Run: `npm test -- projects.controller.spec.ts`
Expected: FAIL because project modules are missing

**Step 3: Write minimal implementation**

- Add project CRUD service and controller
- Add project membership management
- Add project scope guard
- Add frontend project list and project detail shell

**Step 4: Run test to verify it passes**

Run: `npm test -- projects.controller.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/projects backend/src/project-members backend/src/common/guards backend/test/projects frontend/src/features/projects
git commit -m "feat: add project CRUD and membership boundaries"
```

### Task 5: Implement WBS hierarchy model and APIs

**Files:**
- Create: `backend/src/tasks/tasks.module.ts`
- Create: `backend/src/tasks/tasks.controller.ts`
- Create: `backend/src/tasks/tasks.service.ts`
- Create: `backend/src/tasks/dto/create-task.dto.ts`
- Create: `backend/src/tasks/dto/update-task.dto.ts`
- Create: `backend/src/wbs/wbs.module.ts`
- Create: `backend/src/wbs/wbs.service.ts`
- Create: `backend/src/wbs/wbs.controller.ts`
- Test: `backend/test/wbs/wbs.service.spec.ts`
- Create: `frontend/src/features/wbs/wbs-page.tsx`
- Create: `frontend/src/features/wbs/wbs-tree-table.tsx`

**Step 1: Write the failing test**

Create `backend/test/wbs/wbs.service.spec.ts` covering:
- create root task
- create child task
- calculate `depth`
- maintain `sortOrder`
- reject invalid parent relationship

**Step 2: Run test to verify it fails**

Run: `npm test -- wbs.service.spec.ts`
Expected: FAIL because WBS service is missing

**Step 3: Write minimal implementation**

- Implement task CRUD with hierarchical parent-child relationships
- Support multi-level WBS retrieval
- Add WBS tree UI table in frontend

**Step 4: Run test to verify it passes**

Run: `npm test -- wbs.service.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/tasks backend/src/wbs backend/test/wbs frontend/src/features/wbs
git commit -m "feat: add WBS hierarchy management"
```

### Task 6: Add milestones and summary task aggregation

**Files:**
- Create: `backend/src/milestones/milestones.module.ts`
- Create: `backend/src/milestones/milestones.service.ts`
- Create: `backend/src/milestones/milestones.controller.ts`
- Create: `backend/src/tasks/task-rollup.service.ts`
- Test: `backend/test/tasks/task-rollup.service.spec.ts`
- Create: `frontend/src/features/milestones/milestone-page.tsx`

**Step 1: Write the failing test**

Create `backend/test/tasks/task-rollup.service.spec.ts` covering:
- parent date rollup from children
- parent progress rollup from children
- milestone completion reflection

**Step 2: Run test to verify it fails**

Run: `npm test -- task-rollup.service.spec.ts`
Expected: FAIL because rollup service is missing

**Step 3: Write minimal implementation**

- Add milestone APIs
- Add parent task schedule and progress rollup service
- Add milestone management page shell in frontend

**Step 4: Run test to verify it passes**

Run: `npm test -- task-rollup.service.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/milestones backend/src/tasks/task-rollup.service.ts backend/test/tasks frontend/src/features/milestones
git commit -m "feat: add milestones and summary task rollups"
```

### Task 7: Implement dependency rules and validation

**Files:**
- Create: `backend/src/dependencies/dependencies.module.ts`
- Create: `backend/src/dependencies/dependencies.service.ts`
- Create: `backend/src/dependencies/dependencies.controller.ts`
- Create: `backend/src/dependencies/dto/create-dependency.dto.ts`
- Create: `backend/src/scheduling/dependency-validator.service.ts`
- Test: `backend/test/dependencies/dependency-validator.service.spec.ts`

**Step 1: Write the failing test**

Create `backend/test/dependencies/dependency-validator.service.spec.ts` covering:
- create FS dependency
- create SS dependency
- apply lag
- reject circular dependency
- reject cross-project dependency

**Step 2: Run test to verify it fails**

Run: `npm test -- dependency-validator.service.spec.ts`
Expected: FAIL because dependency validator is missing

**Step 3: Write minimal implementation**

- Add dependency CRUD APIs
- Validate dependency types and lag
- Prevent cycles and invalid project boundaries

**Step 4: Run test to verify it passes**

Run: `npm test -- dependency-validator.service.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/dependencies backend/src/scheduling backend/test/dependencies
git commit -m "feat: add dependency validation rules"
```

### Task 8: Add team working calendar and business-day calculations

**Files:**
- Create: `backend/src/project-calendars/project-calendars.module.ts`
- Create: `backend/src/project-calendars/project-calendars.service.ts`
- Create: `backend/src/project-calendars/project-calendars.controller.ts`
- Create: `backend/src/scheduling/business-calendar.service.ts`
- Test: `backend/test/scheduling/business-calendar.service.spec.ts`
- Create: `frontend/src/features/calendar/team-calendar-page.tsx`

**Step 1: Write the failing test**

Create `backend/test/scheduling/business-calendar.service.spec.ts` covering:
- skip weekends
- skip configured holidays
- compute next working date
- compute duration across calendar boundaries

**Step 2: Run test to verify it fails**

Run: `npm test -- business-calendar.service.spec.ts`
Expected: FAIL because calendar service is missing

**Step 3: Write minimal implementation**

- Add project calendar APIs
- Add holiday management
- Add business-day calculation service
- Add frontend calendar settings page

**Step 4: Run test to verify it passes**

Run: `npm test -- business-calendar.service.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/project-calendars backend/src/scheduling/business-calendar.service.ts backend/test/scheduling frontend/src/features/calendar
git commit -m "feat: add project calendar and business-day calculations"
```

### Task 9: Implement manual scheduling flows

**Files:**
- Create: `backend/src/scheduling/manual-scheduling.service.ts`
- Create: `backend/src/gantt/gantt.module.ts`
- Create: `backend/src/gantt/gantt.controller.ts`
- Test: `backend/test/scheduling/manual-scheduling.service.spec.ts`
- Create: `frontend/src/features/gantt/gantt-page.tsx`
- Create: `frontend/src/features/gantt/gantt-adapter.ts`
- Create: `frontend/src/features/gantt/task-editor-drawer.tsx`

**Step 1: Write the failing test**

Create `backend/test/scheduling/manual-scheduling.service.spec.ts` covering:
- task date update in manual mode
- warning payload when dependency conflicts remain
- preserve direct user date edits

**Step 2: Run test to verify it fails**

Run: `npm test -- manual-scheduling.service.spec.ts`
Expected: FAIL because manual scheduling service is missing

**Step 3: Write minimal implementation**

- Add manual scheduling service
- Add Gantt data endpoint
- Add Gantt page with timeline rendering and task date updates
- Add task editor drawer for task detail edits

**Step 4: Run test to verify it passes**

Run: `npm test -- manual-scheduling.service.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/scheduling/manual-scheduling.service.ts backend/src/gantt backend/test/scheduling frontend/src/features/gantt
git commit -m "feat: add manual scheduling and gantt view"
```

### Task 10: Implement automatic scheduling engine

**Files:**
- Create: `backend/src/scheduling/auto-scheduling.service.ts`
- Create: `backend/src/scheduling/schedule-recalculation.job.ts`
- Create: `backend/src/scheduling/scheduling.controller.ts`
- Test: `backend/test/scheduling/auto-scheduling.service.spec.ts`

**Step 1: Write the failing test**

Create `backend/test/scheduling/auto-scheduling.service.spec.ts` covering:
- shift successor task on predecessor delay
- apply dependency type rules
- skip non-working days
- recalculate parent summary dates
- preserve unaffected branches

**Step 2: Run test to verify it fails**

Run: `npm test -- auto-scheduling.service.spec.ts`
Expected: FAIL because auto scheduling service is missing

**Step 3: Write minimal implementation**

- Add automatic scheduling service
- Add project-level schedule recalculation endpoint
- Add async recalculation job hook if recalculation becomes expensive
- Return structured warnings and changeset results

**Step 4: Run test to verify it passes**

Run: `npm test -- auto-scheduling.service.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/scheduling backend/test/scheduling
git commit -m "feat: add automatic scheduling engine"
```

### Task 11: Add scheduling mode switching and project settings

**Files:**
- Create: `backend/src/project-settings/project-settings.module.ts`
- Create: `backend/src/project-settings/project-settings.service.ts`
- Create: `backend/src/project-settings/project-settings.controller.ts`
- Test: `backend/test/projects/project-settings.service.spec.ts`
- Create: `frontend/src/features/projects/project-settings-panel.tsx`

**Step 1: Write the failing test**

Create `backend/test/projects/project-settings.service.spec.ts` covering:
- switch project to manual mode
- switch project to automatic mode
- trigger validation on mode switch

**Step 2: Run test to verify it fails**

Run: `npm test -- project-settings.service.spec.ts`
Expected: FAIL because project settings service is missing

**Step 3: Write minimal implementation**

- Add project settings endpoints
- Persist scheduling mode
- Trigger recalculation on switching to automatic mode
- Add frontend settings control

**Step 4: Run test to verify it passes**

Run: `npm test -- project-settings.service.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/project-settings backend/test/projects frontend/src/features/projects/project-settings-panel.tsx
git commit -m "feat: add scheduling mode switching"
```

### Task 12: Implement resource load calculations and UI

**Files:**
- Create: `backend/src/resources/resources.module.ts`
- Create: `backend/src/resources/resources.service.ts`
- Create: `backend/src/resources/resources.controller.ts`
- Test: `backend/test/resources/resources.service.spec.ts`
- Create: `frontend/src/features/resources/resource-page.tsx`
- Create: `frontend/src/features/resources/resource-load-grid.tsx`

**Step 1: Write the failing test**

Create `backend/test/resources/resources.service.spec.ts` covering:
- aggregate assigned work by user and week
- surface overload based on calendar capacity
- ignore archived projects

**Step 2: Run test to verify it fails**

Run: `npm test -- resources.service.spec.ts`
Expected: FAIL because resource service is missing

**Step 3: Write minimal implementation**

- Add resource load API
- Add overload flagging
- Add frontend resource page and grid view

**Step 4: Run test to verify it passes**

Run: `npm test -- resources.service.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/resources backend/test/resources frontend/src/features/resources
git commit -m "feat: add resource load planning"
```

### Task 13: Add critical path and project health reporting

**Files:**
- Create: `backend/src/reports/reports.module.ts`
- Create: `backend/src/reports/reports.service.ts`
- Create: `backend/src/reports/reports.controller.ts`
- Create: `backend/src/scheduling/critical-path.service.ts`
- Test: `backend/test/reports/reports.service.spec.ts`
- Test: `backend/test/scheduling/critical-path.service.spec.ts`
- Create: `frontend/src/features/reports/project-report-page.tsx`

**Step 1: Write the failing tests**

Create tests for:
- critical path calculation on a dependency graph
- overdue task ratio
- milestone slippage summary
- resource overload count

**Step 2: Run tests to verify they fail**

Run: `npm test -- critical-path.service.spec.ts reports.service.spec.ts`
Expected: FAIL because report services are missing

**Step 3: Write minimal implementation**

- Add critical path calculation service
- Add report aggregation service
- Add frontend reporting page shell

**Step 4: Run tests to verify they pass**

Run: `npm test -- critical-path.service.spec.ts reports.service.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/reports backend/src/scheduling/critical-path.service.ts backend/test/reports backend/test/scheduling frontend/src/features/reports
git commit -m "feat: add critical path and project health reports"
```

### Task 14: Add activity logging and audit trail

**Files:**
- Create: `backend/src/activity-logs/activity-logs.module.ts`
- Create: `backend/src/activity-logs/activity-logs.service.ts`
- Create: `backend/src/activity-logs/activity-logs.controller.ts`
- Test: `backend/test/activity-logs/activity-logs.service.spec.ts`
- Create: `frontend/src/features/activity/activity-page.tsx`

**Step 1: Write the failing test**

Create `backend/test/activity-logs/activity-logs.service.spec.ts` covering:
- task update log entry
- dependency change log entry
- schedule mode change log entry

**Step 2: Run test to verify it fails**

Run: `npm test -- activity-logs.service.spec.ts`
Expected: FAIL because activity log service is missing

**Step 3: Write minimal implementation**

- Add activity log service
- Persist activity on key domain actions
- Add frontend activity page shell

**Step 4: Run test to verify it passes**

Run: `npm test -- activity-logs.service.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add backend/src/activity-logs backend/test/activity-logs frontend/src/features/activity
git commit -m "feat: add activity logging"
```

### Task 15: Build frontend app shell and navigation

**Files:**
- Create: `frontend/src/app/router.tsx`
- Create: `frontend/src/app/app-layout.tsx`
- Create: `frontend/src/app/query-client.ts`
- Create: `frontend/src/components/sidebar.tsx`
- Create: `frontend/src/components/topbar.tsx`
- Test: `frontend/src/app/router.spec.tsx`

**Step 1: Write the failing test**

Create `frontend/src/app/router.spec.tsx` to assert authenticated routes render dashboard and project sections.

**Step 2: Run test to verify it fails**

Run: `npm test -- router.spec.tsx`
Expected: FAIL because router and layout do not exist

**Step 3: Write minimal implementation**

- Build app layout
- Build route configuration
- Add sidebar entries for dashboard, projects, gantt, resources, reports, settings

**Step 4: Run test to verify it passes**

Run: `npm test -- router.spec.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/app frontend/src/components
git commit -m "feat: add admin shell and routing"
```

### Task 16: Add integration, end-to-end flows, and hardening

**Files:**
- Create: `backend/test/integration/project-flow.e2e-spec.ts`
- Create: `frontend/e2e/project-flow.spec.ts`
- Modify: `README.md`
- Modify: `docs/plans/2026-03-10-aceproject-like-system-design.md`

**Step 1: Write the failing integration tests**

Cover the primary flow:
- login
- create project
- add members
- create WBS tasks
- add dependencies
- switch to automatic scheduling
- recalculate schedule
- view resource load

**Step 2: Run tests to verify they fail**

Run: `npm test -- project-flow.e2e-spec.ts`
Run: `npx playwright test project-flow.spec.ts`
Expected: FAIL because the end-to-end flow is incomplete

**Step 3: Write minimal implementation**

- Fill missing glue code
- Fix integration gaps only within planned scope
- Update onboarding documentation and startup instructions

**Step 4: Run final verification**

Run backend tests, frontend tests, and E2E checks.
Expected: all planned checks pass

**Step 5: Commit**

```bash
git add README.md backend/test/integration frontend/e2e docs/plans/2026-03-10-aceproject-like-system-design.md
git commit -m "test: add end-to-end verification for project management flow"
```
