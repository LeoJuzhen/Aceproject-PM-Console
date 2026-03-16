# Permission Point Model Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add the `PROJECT_MANAGER` system role and replace scattered role checks with a centralized permission-point model across backend and frontend.

**Architecture:** Introduce centralized permission resolvers for system roles and project roles, expose computed permissions in the authenticated session payload, and gate backend operations and frontend routes/actions through reusable helpers.

**Tech Stack:** NestJS, TypeScript, Jest, React 19, Vite, Vitest, Zustand, React Router, Ant Design

---

### Task 1: Add backend permission types and resolvers

**Files:**
- Create: `D:\New codex project\backend\src\auth\permissions.types.ts`
- Create: `D:\New codex project\backend\src\auth\permissions.service.ts`
- Modify: `D:\New codex project\backend\src\projects\project.types.ts`
- Test: `D:\New codex project\backend\src\auth\permissions.service.spec.ts`

**Step 1: Write the failing test**

Create resolver tests that assert:
- `SYSTEM_ADMIN` receives `users.manage.system-role`
- system-level `PROJECT_MANAGER` receives `users.read.all` and `projects.members.assign`
- system-level `PROJECT_MANAGER` does not receive `users.manage.system-role`
- project-level `PROJECT_MANAGER` receives `project.members.manage`
- `READ_ONLY_MEMBER` does not receive `project.plan.edit`

**Step 2: Run test to verify it fails**

Run: `npm test -- permissions.service.spec.ts`
Expected: FAIL because permission resolver files do not exist.

**Step 3: Write minimal implementation**

- Add `PROJECT_MANAGER` to the system role union.
- Define system and project permission key unions.
- Implement a service that returns permission arrays for a given system role or project role.

**Step 4: Run test to verify it passes**

Run: `npm test -- permissions.service.spec.ts`
Expected: PASS

### Task 2: Expose permissions in auth and user domain

**Files:**
- Modify: `D:\New codex project\backend\src\users\users.service.ts`
- Modify: `D:\New codex project\backend\src\auth\auth.service.ts`
- Modify: `D:\New codex project\backend\src\users\create-user.dto.ts`
- Modify: `D:\New codex project\backend\src\users\update-user.dto.ts`
- Test: `D:\New codex project\backend\src\auth\auth.service.spec.ts`

**Step 1: Write the failing test**

Add auth service tests that assert:
- login response includes `systemPermissions`
- a `PROJECT_MANAGER` user is returned with the new system role
- system-role editing data accepts `PROJECT_MANAGER`

**Step 2: Run test to verify it fails**

Run: `npm test -- auth.service.spec.ts`
Expected: FAIL because the auth response does not include permissions and DTO unions are incomplete.

**Step 3: Write minimal implementation**

- Add a seeded system-level `PROJECT_MANAGER` user.
- Extend auth responses with computed system permissions.
- Allow user create/update DTOs and service types to accept the new system role.

**Step 4: Run test to verify it passes**

Run: `npm test -- auth.service.spec.ts`
Expected: PASS

### Task 3: Enforce backend permissions on user management APIs

**Files:**
- Create: `D:\New codex project\backend\src\auth\authorization.helpers.ts`
- Modify: `D:\New codex project\backend\src\users\users.controller.ts`
- Modify: `D:\New codex project\backend\src\users\users.service.ts`
- Test: `D:\New codex project\backend\src\users\users.controller.spec.ts`

**Step 1: Write the failing test**

Add controller tests that assert:
- system-level `PROJECT_MANAGER` can list users
- system-level `PROJECT_MANAGER` cannot create or update a user's system role
- `EMPLOYEE` cannot list all users
- `SYSTEM_ADMIN` can still manage system roles

**Step 2: Run test to verify it fails**

Run: `npm test -- users.controller.spec.ts`
Expected: FAIL because controller methods do not enforce permission checks.

**Step 3: Write minimal implementation**

- Add helper assertions around system permissions.
- Pass the acting user into sensitive operations.
- Block system-role changes unless `users.manage.system-role` is present.
- Block listing users unless `users.read.all` is present.

**Step 4: Run test to verify it passes**

Run: `npm test -- users.controller.spec.ts`
Expected: PASS

### Task 4: Enforce backend permissions on project member APIs

**Files:**
- Modify: `D:\New codex project\backend\src\project-members\project-members.controller.ts`
- Modify: `D:\New codex project\backend\src\project-members\project-members.service.ts`
- Test: `D:\New codex project\backend\src\project-members\project-members.service.spec.ts`

**Step 1: Write the failing test**

Add tests that assert:
- system-level `PROJECT_MANAGER` can list members and manage assignments
- project-level `PROJECT_MANAGER` can manage members inside the project
- `READ_ONLY_MEMBER` cannot manage members
- users without project membership cannot manage members unless their system permissions allow it

**Step 2: Run test to verify it fails**

Run: `npm test -- project-members.service.spec.ts`
Expected: FAIL because service methods do not check permissions.

**Step 3: Write minimal implementation**

- Combine system permission and project permission evaluation inside project member operations.
- Require `project.members.read` or system equivalent for reads.
- Require `project.members.manage` or `projects.members.assign` for writes.

**Step 4: Run test to verify it passes**

Run: `npm test -- project-members.service.spec.ts`
Expected: PASS

### Task 5: Add frontend permission helpers and session typing

**Files:**
- Create: `D:\New codex project\frontend\src\features\auth\permissions.ts`
- Test: `D:\New codex project\frontend\src\features\auth\permissions.spec.ts`
- Modify: `D:\New codex project\frontend\src\features\auth\auth-api.ts`
- Modify: `D:\New codex project\frontend\src\features\auth\use-auth-store.ts`

**Step 1: Write the failing test**

Add permission helper tests that assert:
- system-level `PROJECT_MANAGER` can read all users
- `EMPLOYEE` cannot manage users
- project-level `PROJECT_MANAGER` can manage project members
- `READ_ONLY_MEMBER` cannot manage project members

**Step 2: Run test to verify it fails**

Run: `npm test -- permissions.spec.ts`
Expected: FAIL because helper functions and permission types do not exist.

**Step 3: Write minimal implementation**

- Extend the current user type with `systemPermissions`.
- Add frontend permission helper functions based on permission keys and project roles.

**Step 4: Run test to verify it passes**

Run: `npm test -- permissions.spec.ts`
Expected: PASS

### Task 6: Gate routes and sidebar navigation

**Files:**
- Modify: `D:\New codex project\frontend\src\app\router.tsx`
- Modify: `D:\New codex project\frontend\src\components\sidebar.tsx`
- Test: `D:\New codex project\frontend\src\app\router.spec.tsx`

**Step 1: Write the failing test**

Add route tests that assert:
- users without `users.read.all` cannot access `/users`
- authorized users can access `/users`
- sidebar hides unauthorized menu items

**Step 2: Run test to verify it fails**

Run: `npm test -- router.spec.tsx`
Expected: FAIL because routes and navigation are not permission-aware.

**Step 3: Write minimal implementation**

- Add simple guarded route wrappers.
- Filter sidebar items based on the current user's system permissions.

**Step 4: Run test to verify it passes**

Run: `npm test -- router.spec.tsx`
Expected: PASS

### Task 7: Gate user management and project member UI actions

**Files:**
- Modify: `D:\New codex project\frontend\src\features\users\users-api.ts`
- Modify: `D:\New codex project\frontend\src\features\users\users-page.tsx`
- Modify: `D:\New codex project\frontend\src\features\users\user-form-drawer.tsx`
- Modify: `D:\New codex project\frontend\src\features\projects\project-members-api.ts`
- Modify: `D:\New codex project\frontend\src\features\projects\project-members-page.tsx`
- Test: `D:\New codex project\frontend\src\features\users\users-page.spec.tsx`
- Test: `D:\New codex project\frontend\src\features\projects\project-members-page.spec.tsx`

**Step 1: Write the failing test**

Add component tests that assert:
- system-level `PROJECT_MANAGER` can view the user list but cannot edit system roles
- `SYSTEM_ADMIN` can edit system roles
- unauthorized users do not see user-management actions
- project managers see member management controls
- read-only members do not see member-management controls

**Step 2: Run test to verify it fails**

Run: `npm test -- users-page.spec.tsx project-members-page.spec.tsx`
Expected: FAIL because the UI renders all actions unconditionally.

**Step 3: Write minimal implementation**

- Update API types to include the new system role and session permissions.
- Hide or disable privileged controls based on the permission helpers.
- Keep full-user selector availability for allowed actors.

**Step 4: Run test to verify it passes**

Run: `npm test -- users-page.spec.tsx project-members-page.spec.tsx`
Expected: PASS

### Task 8: Run focused verification

**Files:**
- No code changes expected

**Step 1: Run backend focused tests**

Run: `npm test -- permissions.service.spec.ts auth.service.spec.ts users.controller.spec.ts project-members.service.spec.ts`
Expected: PASS

**Step 2: Run frontend focused tests**

Run: `npm test -- permissions.spec.ts router.spec.tsx users-page.spec.tsx project-members-page.spec.tsx`
Expected: PASS

**Step 3: Review diffs**

Run: `git diff -- docs/plans backend frontend`
Expected: permission-model changes only
