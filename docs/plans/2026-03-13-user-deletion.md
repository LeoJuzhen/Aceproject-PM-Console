# User Deletion Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add system-administrator-only logical user deletion with self-delete protection, membership cleanup, and frontend delete controls.

**Architecture:** Extend the existing user permission model with a `users.delete` permission, add logical deletion to the in-memory user store, clean up project memberships during deletion, and expose a delete action only to system administrators in the frontend. Historical references are preserved by returning a placeholder public profile for deleted users.

**Tech Stack:** NestJS, TypeScript, Jest, React 19, Vitest, React Query, Zustand, Ant Design

---

### Task 1: Add backend delete permission mapping

**Files:**
- Modify: `D:\New codex project\backend\src\auth\permissions.types.ts`
- Modify: `D:\New codex project\backend\src\auth\permissions.service.ts`
- Test: `D:\New codex project\backend\test\auth\permissions.service.spec.ts`

**Step 1: Write the failing test**

Add assertions that:
- `SYSTEM_ADMIN` includes `users.delete`
- `PROJECT_MANAGER` does not include `users.delete`

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- permissions.service.spec.ts`
Expected: FAIL because `users.delete` is not mapped.

**Step 3: Write minimal implementation**

- Extend the system permission union with `users.delete`
- Add `users.delete` to the `SYSTEM_ADMIN` permission mapping only

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- permissions.service.spec.ts`
Expected: PASS

### Task 2: Add logical deletion to the backend user domain

**Files:**
- Modify: `D:\New codex project\backend\src\users\users.service.ts`
- Test: `D:\New codex project\backend\test\users.service.spec.ts`

**Step 1: Write the failing test**

Add tests that:
- a deleted user disappears from `listUsers()`
- deleted users cannot log in via `findByIdentifier()`
- `findPublicById()` returns a placeholder for deleted users
- self-delete is rejected
- non-admin deletion is rejected

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- users.service.spec.ts`
Expected: FAIL because no delete path exists.

**Step 3: Write minimal implementation**

- Add `deletedAt` to the in-memory user model
- Filter deleted users from active-user queries
- Add `deleteUser(actorUserId, userId)` with self-delete and permission guards
- Keep `findPublicById()` returning a placeholder for deleted users

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- users.service.spec.ts`
Expected: PASS

### Task 3: Remove project memberships on user deletion

**Files:**
- Modify: `D:\New codex project\backend\src\project-members\project-members.service.ts`
- Modify: `D:\New codex project\backend\src\users\users.service.ts`
- Test: `D:\New codex project\backend\test\project-members.service.spec.ts`

**Step 1: Write the failing test**

Add a test that deleting a user removes their memberships from project member listings.

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- project-members.service.spec.ts`
Expected: FAIL because memberships are not cleaned up on deletion.

**Step 3: Write minimal implementation**

- Add a membership removal helper for a user id
- Invoke it from `UsersService.deleteUser()`

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- project-members.service.spec.ts`
Expected: PASS

### Task 4: Expose backend delete endpoint

**Files:**
- Modify: `D:\New codex project\backend\src\users\users.controller.ts`
- Test: `D:\New codex project\backend\test\users.service.spec.ts`

**Step 1: Write the failing test**

Add or extend service/controller-level coverage to show the delete path is reachable for system admins and blocked otherwise.

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- users.service.spec.ts`
Expected: FAIL because no delete endpoint exists.

**Step 3: Write minimal implementation**

- Add `DELETE /users/:userId`
- Thread `x-user-id` into the delete call

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- users.service.spec.ts`
Expected: PASS

### Task 5: Add frontend delete mutation and action visibility

**Files:**
- Modify: `D:\New codex project\frontend\src\features\users\users-api.ts`
- Modify: `D:\New codex project\frontend\src\features\users\users-page.tsx`
- Test: `D:\New codex project\frontend\src\features\users\users-page.spec.tsx`

**Step 1: Write the failing test**

Add tests that:
- system administrators see a delete action
- system-level project managers do not
- self rows do not show delete action

**Step 2: Run test to verify it fails**

Run: `npm.cmd test -- users-page.spec.tsx`
Expected: FAIL because the UI has no delete action.

**Step 3: Write minimal implementation**

- Add a delete mutation in `users-api.ts`
- Render a delete button only when the current user has `users.delete` and the row is not the current user
- Invalidate the user list on success

**Step 4: Run test to verify it passes**

Run: `npm.cmd test -- users-page.spec.tsx`
Expected: PASS

### Task 6: Run focused verification

**Files:**
- No code changes expected

**Step 1: Run backend focused tests**

Run: `npm.cmd test -- permissions.service.spec.ts users.service.spec.ts project-members.service.spec.ts`
Expected: PASS

**Step 2: Run frontend focused tests**

Run: `npm.cmd test -- users-page.spec.tsx`
Expected: PASS

**Step 3: Run build checks**

Run: `npm.cmd run build`
Expected: PASS in `backend`

Run: `npm.cmd run build`
Expected: PASS in `frontend`
