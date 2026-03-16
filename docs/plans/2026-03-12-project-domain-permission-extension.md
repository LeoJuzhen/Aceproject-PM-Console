# Project Domain Permission Extension Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Extend the permission-point model from user management into project list, project detail, WBS, Gantt, and project settings with correct read-only and edit behavior.

**Architecture:** Expand backend permission resolvers with project-domain permission points, centralize project access assertions, and enforce project read/edit permissions in project-domain controllers and services. On the frontend, consume the same model through permission helpers so routes, actions, and forms degrade to read-only rather than exposing unauthorized mutations.

**Tech Stack:** NestJS, TypeScript, Jest, React 19, Vite, Vitest, React Query, Zustand, Ant Design

---

### Task 1: Extend backend permission keys for the project domain

**Files:**
- Modify: `D:\New codex project\backend\src\auth\permissions.types.ts`
- Modify: `D:\New codex project\backend\src\auth\permissions.service.ts`
- Test: `D:\New codex project\backend\test\auth\permissions.service.spec.ts`

**Step 1: Write the failing test**

Add resolver assertions for:
- system-level `PROJECT_MANAGER` includes `projects.read.all`, `project.wbs.edit`, `project.gantt.edit`, and `project.settings.update`
- `PROJECT_ADMIN` includes `project.settings.update`
- `PROJECT_MANAGER` includes `project.wbs.edit` and `project.gantt.edit` but not `project.settings.update`
- `PROJECT_MEMBER` and `READ_ONLY_MEMBER` include read permissions but not edit permissions

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- permissions.service.spec.ts`
Expected: FAIL because the new project-domain permission keys are not mapped.

**Step 3: Write minimal implementation**

- Expand the permission unions with project-domain read/edit keys.
- Extend system-role and project-role permission maps with the new project access behavior.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- permissions.service.spec.ts`
Expected: PASS

### Task 2: Centralize backend project access and project action assertions

**Files:**
- Modify: `D:\New codex project\backend\src\auth\authorization.helpers.ts`
- Modify: `D:\New codex project\backend\src\common\guards\project-scope.guard.ts`
- Modify: `D:\New codex project\backend\src\project-members\project-members.service.ts`
- Modify: `D:\New codex project\backend\src\users\users.service.ts`
- Test: `D:\New codex project\backend\test\projects\projects.controller.spec.ts`

**Step 1: Write the failing test**

Add project-access tests that assert:
- `SYSTEM_ADMIN` can access any project
- system-level `PROJECT_MANAGER` can access any project
- `EMPLOYEE` is denied when not a project member

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- projects.controller.spec.ts`
Expected: FAIL because the project access guard still only recognizes `SYSTEM_ADMIN` and membership.

**Step 3: Write minimal implementation**

- Add helper functions to resolve actor system permissions and project-role-derived permissions.
- Update project-access logic so system-level `PROJECT_MANAGER` bypasses membership checks.
- Keep employee access membership-bound.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- projects.controller.spec.ts`
Expected: PASS

### Task 3: Enforce project-domain permissions in project list and project detail APIs

**Files:**
- Modify: `D:\New codex project\backend\src\projects\projects.controller.ts`
- Modify: `D:\New codex project\backend\src\projects\projects.service.ts`
- Test: `D:\New codex project\backend\test\projects\projects.controller.spec.ts`

**Step 1: Write the failing test**

Extend controller/service tests to assert:
- system-level `PROJECT_MANAGER` sees all active projects in `GET /projects`
- `EMPLOYEE` only sees assigned projects
- `PATCH /projects/:projectId` requires project update permission

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- projects.controller.spec.ts`
Expected: FAIL because project list and update logic still use the old role checks.

**Step 3: Write minimal implementation**

- Move project list visibility to permission-based filtering.
- Require project update permission before mutating project details.
- Ensure project creation still uses the intended system-level project-create permission.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- projects.controller.spec.ts`
Expected: PASS

### Task 4: Enforce WBS read vs edit permissions on the backend

**Files:**
- Modify: `D:\New codex project\backend\src\wbs\wbs.controller.ts`
- Modify: `D:\New codex project\backend\src\wbs\wbs.service.ts`
- Test: `D:\New codex project\backend\test\wbs\wbs.service.spec.ts`

**Step 1: Write the failing test**

Add tests that assert:
- users with `project.wbs.read` can fetch WBS
- users without project access are rejected
- users lacking `project.wbs.edit` cannot create WBS tasks

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- wbs.service.spec.ts`
Expected: FAIL because WBS endpoints currently perform no permission checks.

**Step 3: Write minimal implementation**

- Thread actor identity into WBS controller methods.
- Assert `project.wbs.read` on reads and `project.wbs.edit` on writes.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- wbs.service.spec.ts`
Expected: PASS

### Task 5: Enforce Gantt read vs edit permissions on the backend

**Files:**
- Modify: `D:\New codex project\backend\src\gantt\gantt.controller.ts`
- Modify: `D:\New codex project\backend\src\tasks\tasks.service.ts`
- Modify: `D:\New codex project\backend\src\scheduling\manual-scheduling.service.ts`
- Test: `D:\New codex project\backend\test\scheduling\manual-scheduling.service.spec.ts`
- Test: `D:\New codex project\backend\test\projects\projects.controller.spec.ts`

**Step 1: Write the failing test**

Add tests that assert:
- actors with `project.gantt.read` can fetch Gantt data
- actors without `project.gantt.edit` cannot update task dates
- system-level `PROJECT_MANAGER` can update task dates across projects

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- manual-scheduling.service.spec.ts projects.controller.spec.ts`
Expected: FAIL because task-date mutations do not currently authorize by project permission.

**Step 3: Write minimal implementation**

- Resolve the task's project before updating dates.
- Assert `project.gantt.edit` before scheduling mutations.
- Guard Gantt reads with `project.gantt.read`.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- manual-scheduling.service.spec.ts projects.controller.spec.ts`
Expected: PASS

### Task 6: Enforce project settings read vs update permissions on the backend

**Files:**
- Modify: `D:\New codex project\backend\src\project-settings\project-settings.controller.ts`
- Modify: `D:\New codex project\backend\src\project-settings\project-settings.service.ts`
- Test: `D:\New codex project\backend\test\projects\project-settings.service.spec.ts`

**Step 1: Write the failing test**

Add tests that assert:
- project members with read access can fetch settings
- project managers without settings-update permission cannot patch settings
- `PROJECT_ADMIN`, system-level `PROJECT_MANAGER`, and `SYSTEM_ADMIN` can patch settings

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- project-settings.service.spec.ts`
Expected: FAIL because settings endpoints currently allow any caller that reaches them.

**Step 3: Write minimal implementation**

- Thread actor identity into settings controller methods.
- Assert `project.settings.read` for reads and `project.settings.update` for writes.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- project-settings.service.spec.ts`
Expected: PASS

### Task 7: Extend frontend project-domain permission helpers

**Files:**
- Modify: `D:\New codex project\frontend\src\features\auth\permissions.ts`
- Test: `D:\New codex project\frontend\src\features\auth\permissions.spec.ts`

**Step 1: Write the failing test**

Add helper tests that assert:
- system-level `PROJECT_MANAGER` can read and edit project detail, WBS, Gantt, and settings
- `PROJECT_MANAGER` project role can edit WBS and Gantt but not project settings
- `PROJECT_MEMBER` and `READ_ONLY_MEMBER` are read-only for WBS and Gantt

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- permissions.spec.ts`
Expected: FAIL because the helper layer does not yet expose project-domain read/edit predicates.

**Step 3: Write minimal implementation**

- Add explicit helpers for project detail access, WBS read/edit, Gantt read/edit, and settings read/update.
- Keep helper inputs limited to system permissions and project role.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- permissions.spec.ts`
Expected: PASS

### Task 8: Apply project-domain visibility to project list and project detail UI

**Files:**
- Modify: `D:\New codex project\frontend\src\features\projects\projects-api.ts`
- Modify: `D:\New codex project\frontend\src\features\projects\project-list-page.tsx`
- Modify: `D:\New codex project\frontend\src\features\projects\project-detail-page.tsx`
- Test: `D:\New codex project\frontend\src\features\projects\project-list-page.spec.tsx`
- Test: `D:\New codex project\frontend\src\features\projects\project-detail-page.spec.tsx`

**Step 1: Write the failing test**

Add component tests that assert:
- employees only see assigned projects from the API result
- project detail hides the member-management action when the actor lacks member-management permission
- denied project detail requests do not silently fall back to unrelated seed data

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- project-list-page.spec.tsx project-detail-page.spec.tsx`
Expected: FAIL because project pages still assume universal access and fallback data.

**Step 3: Write minimal implementation**

- Remove permission-breaking fallbacks for denied project detail responses.
- Render permission-aware actions in the project detail page.
- Keep project list driven by backend-filtered results.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- project-list-page.spec.tsx project-detail-page.spec.tsx`
Expected: PASS

### Task 9: Apply read-only project-domain permissions to WBS, Gantt, and project settings UI

**Files:**
- Modify: `D:\New codex project\frontend\src\features\wbs\wbs-tree-table.tsx`
- Modify: `D:\New codex project\frontend\src\features\gantt\gantt-page.tsx`
- Modify: `D:\New codex project\frontend\src\features\gantt\gantt-host.tsx`
- Modify: `D:\New codex project\frontend\src\features\projects\project-settings-panel.tsx`
- Test: `D:\New codex project\frontend\src\features\wbs\wbs-page.spec.tsx`
- Test: `D:\New codex project\frontend\src\features\gantt\gantt-page.spec.tsx`
- Test: `D:\New codex project\frontend\src\features\projects\project-settings-panel.spec.tsx`

**Step 1: Write the failing test**

Add tests that assert:
- read-only actors do not see WBS create actions
- read-only actors cannot trigger Gantt edit controls, date edits, or dependency creation
- project settings render in read-only mode without a save button when update permission is missing

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- wbs-page.spec.tsx gantt-page.spec.tsx project-settings-panel.spec.tsx`
Expected: FAIL because those pages currently expose editing controls unconditionally.

**Step 3: Write minimal implementation**

- Gate WBS create controls behind `project.wbs.edit`.
- Add a read-only mode to Gantt page and host interactions.
- Disable or hide settings mutations without `project.settings.update`.

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- wbs-page.spec.tsx gantt-page.spec.tsx project-settings-panel.spec.tsx`
Expected: PASS

### Task 10: Run focused verification

**Files:**
- No code changes expected

**Step 1: Run backend focused tests**

Run: `npm.cmd test -- permissions.service.spec.ts projects.controller.spec.ts wbs.service.spec.ts manual-scheduling.service.spec.ts project-settings.service.spec.ts`
Expected: PASS

**Step 2: Run frontend focused tests**

Run: `npm.cmd test -- permissions.spec.ts project-list-page.spec.tsx project-detail-page.spec.tsx wbs-page.spec.tsx gantt-page.spec.tsx project-settings-panel.spec.tsx`
Expected: PASS

**Step 3: Review diff scope**

Run: `git diff -- docs/plans backend frontend`
Expected: only project-domain permission model changes and related tests
